<script setup lang="ts">
import { Textarea as ShadcnTextarea } from '../../shadcn/textarea'
import type { TextareaProps } from './types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<TextareaProps>(), {
  id: undefined,
  modelValue: undefined,
  autocomplete: undefined,
  rows: undefined,
  minRows: undefined,
  maxRows: undefined,
  maxlength: undefined,
  maxLines: undefined,
  showCount: false,
  size: undefined,
  rounded: false,
  readonly: false,
  disabled: false,
  invalid: false,
  class: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'change': [value: string]
}>()

const { t } = useI18n()

const isInvalid = useFormItemInvalid(() => props.invalid)
const formItemAttrs = useFormItemControl({ labelable: true, id: () => props.id })

// Internal value tracks the actual textarea content, independent of parent's modelValue
const internalValue = ref(props.modelValue)

// Sync internal value when parent updates modelValue
watch(() => props.modelValue, value => {
  internalValue.value = value
})

// A limit below one line would leave no room for content at all
const lineLimit = computed(() =>
  props.maxLines !== undefined && props.maxLines >= 1 ? props.maxLines : undefined,
)

function countLines (value: string) {
  return value === '' ? 0 : value.split('\n').length
}

/** Keep the leading lines and drop everything past the line limit */
function clampLines (value: string) {
  const limit = lineLimit.value
  if (limit === undefined || countLines(value) <= limit) return value
  return value.split('\n').slice(0, limit).join('\n')
}

const countText = computed(() => {
  const value = internalValue.value ?? ''
  const lines = countLines(value)
  const linesPart = lineLimit.value === undefined ? `${lines}` : `${lines} / ${lineLimit.value}`
  const charsPart = props.maxlength === undefined ? `${value.length}` : `${value.length} / ${props.maxlength}`
  return `${t('components.ui.Textarea.lines', { count: linesPart })} · ${charsPart}`
})

function handleInput (event: Event) {
  const target = event.target as HTMLTextAreaElement
  const value = clampLines(target.value)
  if (value !== target.value) {
    const caret = Math.min(target.selectionStart, value.length)
    target.value = value
    target.setSelectionRange(caret, caret)
    // Re-dispatch so the inner textarea's own v-model state follows the trimmed value
    target.dispatchEvent(new Event('input', { bubbles: true }))
    return
  }
  internalValue.value = value
  emit('update:modelValue', value)
}

// Reject line breaks beyond the line limit; overflow from pasting is trimmed in handleInput
function handleKeydown (event: KeyboardEvent) {
  const limit = lineLimit.value
  // While composing, Enter commits the IME candidate instead of inserting a line break
  if (limit === undefined || event.key !== 'Enter' || event.isComposing) return
  const { value, selectionStart, selectionEnd } = event.target as HTMLTextAreaElement
  const next = `${value.slice(0, selectionStart)}\n${value.slice(selectionEnd)}`
  if (countLines(next) > limit) event.preventDefault()
}

function handleChange (event: Event) {
  const target = event.target as HTMLTextAreaElement
  emit('change', target.value)
}

// Height of n rows: n lines plus the padding and borders, which add up to
// the control height minus one line; where a line outgrows the control
// height (16px text on a compact tier), the padding is gone and only the
// borders add.
function rowsHeight (rows: number) {
  return `max(calc(var(--control-height) + ${rows - 1}lh), calc(${rows}lh + 2px))`
}

// Auto-sizing bounds; `rows` fixes the height instead.
const heightStyle = computed(() => {
  if (props.rows) return undefined
  return {
    minHeight: props.minRows ? rowsHeight(props.minRows) : undefined,
    maxHeight: props.maxRows ? rowsHeight(props.maxRows) : undefined,
  }
})

const mergedClass = computed(() =>
  cn(
    `
      md:text-(length:--control-font-size)
      md:leading-(--control-line-height)
      px-(--control-px) py-[calc((var(--control-height)-1lh)/2-1px)]
    `,
    // With `rows` the height follows the rows, so one row is as tall as a
    // single-line input of the same tier, and resizing stops at one line;
    // without it the textarea grows with its content, from the base minimum
    // height or `minRows` up to `maxRows`.
    props.rows
      ? 'field-sizing-fixed! min-h-[max(var(--control-height),calc(1lh+2px))]'
      : '',
    // Half a single-line control's height, so more lines don't round it further.
    props.rounded && 'rounded-[calc(var(--control-height)/2)]',
    props.readonly && !props.disabled && `
      pr-[calc(var(--control-px)*2+var(--control-icon))]
    `,
    props.class,
  ),
)
</script>

<template>
  <div
    class="multiline-control"
    :data-control-size="size"
    v-bind="formControlAttrs(disabled, readonly)"
  >
    <input
      v-if="readonly && !disabled && $attrs.name"
      type="hidden"
      :name="String($attrs.name)"
      :form="($attrs.form as string | undefined)"
      :value="internalValue"
    >
    <ShadcnTextarea
      :modelValue="modelValue"
      :rows="rows"
      :maxlength="maxlength"
      :readonly="readonly"
      :disabled="disabled || readonly"
      :class="mergedClass"
      :style="heightStyle"
      :aria-invalid="isInvalid || undefined"
      :data-1p-ignore="autocomplete === 'off' || !autocomplete ? true : undefined"
      :autocomplete="autocomplete || 'off'"
      v-bind="{ ...formItemAttrs($attrs), ...$attrs }"
      @input="handleInput"
      @keydown="handleKeydown"
      @change="handleChange"
    />
    <div
      v-if="showCount"
      class="
        mt-1 text-muted-foreground text-right text-(length:--control-font-size)
        leading-(--control-line-height)
      "
    >
      {{ countText }}
    </div>
  </div>
</template>
