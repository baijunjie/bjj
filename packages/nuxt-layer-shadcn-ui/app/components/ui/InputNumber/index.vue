<script setup lang="ts">
import { useLocale } from 'reka-ui'
import {
  NumberField,
  NumberFieldContent,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
} from '../../shadcn/number-field'
import type { InputNumberAlign, InputNumberProps } from './types'

// aria-* attrs go to the input; everything else (e.g. `formatOptions`, listeners) stays on the root
defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<InputNumberProps>(), {
  id: undefined,
  modelValue: undefined,
  min: undefined,
  max: undefined,
  step: undefined,
  readonly: false,
  disabled: false,
  variant: 'stepper',
  showButtons: true,
  placeholder: undefined,
  align: undefined,
  size: undefined,
  rounded: false,
  invalid: false,
  class: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: number | undefined]
}>()

const slots = defineSlots<{
  prefix?: () => any
  /** Icon or text inside the field, after the value. */
  suffix?: () => any
}>()

const model = computed({
  get: () => props.modelValue,
  set: value => {
    if (!props.readonly && !props.disabled) emit('update:modelValue', value)
  },
})

const isInvalid = useFormItemInvalid(() => props.invalid)
const formItemAttrs = useFormItemControl({ labelable: true, id: () => props.id })

function splitAttrs (attrs: Record<string, unknown>, aria: boolean) {
  return Object.fromEntries(Object.entries(attrs).filter(([ key ]) => key.startsWith('aria-') === aria))
}

function inputAttrs (attrs: Record<string, unknown>) {
  return { ...formItemAttrs(attrs), ...splitAttrs(attrs, true) }
}

const contentClass = computed(() =>
  cn(
    `
      border-input shadow-xs
      dark:bg-input/30
      flex h-(--control-height) items-center border
      transition-[color,box-shadow]
    `,
    props.rounded ? 'rounded-full' : 'rounded-md',
    `
      has-[[data-slot=input]:focus-visible]:border-ring
      has-[[data-slot=input]:focus-visible]:ring-ring/50
      has-[[data-slot=input]:focus-visible]:ring-[3px]
    `,
    isInvalid.value && `
      border-destructive ring-destructive/20
      dark:ring-destructive/40
      has-[[data-slot=input]:focus-visible]:border-destructive
      has-[[data-slot=input]:focus-visible]:ring-destructive/20
      dark:has-[[data-slot=input]:focus-visible]:ring-destructive/40
    `,
  ),
)

// Steppers fill the control's height; their width comes from the icon plus the tier's padding.
const buttonClass = `
  static translate-y-0 shrink-0 cursor-pointer self-stretch py-0 px-(--control-stepper-px)
  [&>svg]:size-(--control-icon)
`

const alignClass = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
} satisfies Record<InputNumberAlign, string>

const inputClass = computed(() =>
  cn(
    `
      min-w-0 text-base
      md:text-(length:--control-font-size)
      md:leading-(--control-line-height)
      h-full flex-1 rounded-none border-0 px-(--control-px) shadow-none
      focus-visible:ring-0
    `,
    alignClass[props.align ?? (props.variant === 'plain' ? 'left' : 'center')],
    // An addon already separates the value from that edge, so tighten the gap next to it.
    slots.prefix && 'pl-(--control-gap)',
    slots.suffix && 'pr-(--control-gap)',
  ),
)

const addonClass = computed(() =>
  cn(
    `
      text-muted-foreground gap-1 font-medium flex shrink-0 cursor-text
      items-center text-(length:--control-font-size)
      leading-(--control-line-height) select-none
      [&>svg]:size-(--control-icon)
    `,
    props.readonly && 'select-text',
  ),
)

// The stepper buttons pad the content edges themselves; without them the addon does it.
const showSteppers = computed(() => props.variant === 'stepper' && props.showButtons && !props.readonly)
const prefixClass = computed(() =>
  cn(addonClass.value, !showSteppers.value && 'pl-(--control-px)'),
)
const suffixClass = computed(() =>
  cn(addonClass.value, !showSteppers.value && 'pr-(--control-px)'),
)

// Validate the inserted text, not the whole formatted value: existing
// grouping separators, currency symbols and percent signs must survive.
const locale = useLocale()
const attrs = useAttrs()
const symbols = computed(() => {
  const format = new Intl.NumberFormat(typeof attrs.locale === 'string' ? attrs.locale : locale.value)
  const part = (value: number, type: Intl.NumberFormatPartTypes) =>
    format.formatToParts(value).find(item => item.type === type)?.value
  return {
    decimal: part(1.1, 'decimal') ?? '.',
    minus: [ ...new Set([ '-', part(-1, 'minusSign') ?? '-' ]) ],
  }
})

type Snapshot = { value: string, start: number, end: number }

function snapshot (input: HTMLInputElement): Snapshot {
  return { value: input.value, start: input.selectionStart ?? 0, end: input.selectionEnd ?? 0 }
}

let composition: Snapshot | undefined

// East Asian IMEs commit full-width characters; Reka parses neither the
// full-width minus nor, in every locale, the full-width decimal point.
function toHalfWidth (text: string) {
  return text
    .replace(/[０-９]/g, char => String.fromCharCode(char.charCodeAt(0) - 0xFEE0))
    .replace(/－/g, '-')
    .replace(/．/g, '.')
}

function validInsertion (text: string, before: Snapshot) {
  const { decimal, minus } = symbols.value
  const rest = before.value.slice(0, before.start) + before.value.slice(before.end)
  // A sign may only lead the value, once, and only where `min` allows negatives
  // (Reka's own rule, which it skips while an IME is composing).
  const sign = minus.find(symbol => text.startsWith(symbol))
  const signed = sign && before.start === 0 && !minus.some(symbol => rest.includes(symbol))
    && (props.min === undefined || props.min < 0)
  const unsigned = signed ? text.slice(sign.length) : text
  const digits = rest.includes(decimal) ? unsigned : unsigned.replace(decimal, '')
  return !/[^0-9]/.test(digits)
}

// Write the field directly and sync Reka's draft.
function setInput (input: HTMLInputElement, value: string, start: number, end = start) {
  input.value = value
  input.setSelectionRange(start, end)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

function replaceSelection (input: HTMLInputElement, before: Snapshot, text: string) {
  const value = before.value.slice(0, before.start) + text + before.value.slice(before.end)
  setInput(input, value, before.start + text.length)
}

function handleBeforeInput (event: InputEvent) {
  // Reka validates the unchanged value on Backspace, trapping invalid text.
  if (event.inputType.startsWith('delete')) {
    event.stopPropagation()
    return
  }
  if (event.isComposing || composition || !event.inputType.startsWith('insert')) return
  const text = event.data ?? event.dataTransfer?.getData('text/plain')
  if (!text) return
  const input = event.target as HTMLInputElement
  const before = snapshot(input)
  const normalized = toHalfWidth(text)
  if (!validInsertion(normalized, before)) {
    event.preventDefault()
  } else if (normalized !== text) {
    event.preventDefault()
    event.stopPropagation()
    replaceSelection(input, before, normalized)
  }
}

function handleCompositionStart (event: CompositionEvent) {
  composition = snapshot(event.target as HTMLInputElement)
}

function handleCompositionEnd (event: CompositionEvent) {
  // IME edits are not cancelable: rewrite the committed text in half-width,
  // or restore the original selection if it isn't a valid numeric insertion.
  const before = composition
  composition = undefined
  if (!before) return
  const input = event.target as HTMLInputElement
  const normalized = toHalfWidth(event.data)
  if (!validInsertion(normalized, before)) setInput(input, before.value, before.start, before.end)
  else if (normalized !== event.data) replaceSelection(input, before, normalized)
}

// Reka handles Home/End and wheel before the native readonly check.
// Leave browser defaults intact for caret movement and selection.
function guardReadonly (event: Event) {
  if (!props.readonly) return
  if (event instanceof KeyboardEvent && ![ 'Home', 'End', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Enter' ].includes(event.key)) return
  event.stopPropagation()
}

// Clicking an addon should feel like clicking the field itself.
function focusInput (event: MouseEvent) {
  if (props.readonly || props.disabled) return
  if (event.target instanceof Element && event.target.closest('button, a')) return
  const addon = event.currentTarget as HTMLElement
  addon.parentElement?.querySelector('input')?.focus()
}
</script>

<template>
  <NumberField
    v-bind="splitAttrs($attrs, false)"
    v-model="model"
    :stepSnapping="step !== undefined"
    :class="props.class"
    :min="min"
    :max="max"
    :step="step ?? 1"
    :readonly="readonly"
    :disabled="disabled"
  >
    <NumberFieldContent
      class="number-control"
      :class="contentClass"
      v-bind="formControlAttrs(disabled, readonly)"
      :data-control-size="size"
    >
      <NumberFieldDecrement
        v-if="showSteppers"
        :class="buttonClass"
      />
      <span
        v-if="slots.prefix"
        :class="prefixClass"
        @click="focusInput"
      >
        <slot name="prefix" />
      </span>
      <NumberFieldInput
        v-bind="inputAttrs($attrs)"
        :disabled="disabled || readonly"
        :placeholder="placeholder"
        :class="inputClass"
        @beforeinput.capture="handleBeforeInput"
        @compositionstart="handleCompositionStart"
        @compositionend="handleCompositionEnd"
        @keydown.capture="guardReadonly"
        @wheel.capture="guardReadonly"
      />
      <span
        v-if="slots.suffix"
        :class="suffixClass"
        @click="focusInput"
      >
        <slot name="suffix" />
      </span>
      <NumberFieldIncrement
        v-if="showSteppers"
        :class="buttonClass"
      />
    </NumberFieldContent>
  </NumberField>
</template>
