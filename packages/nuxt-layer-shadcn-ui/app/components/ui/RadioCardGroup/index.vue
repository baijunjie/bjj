<script setup lang="ts">
import {
  RadioGroup as ShadcnRadioGroup,
  RadioGroupItem as ShadcnRadioGroupItem,
} from '../../shadcn/radio-group'
import type { RadioCardGroupOption, RadioCardGroupProps } from './types'

const props = withDefaults(defineProps<RadioCardGroupProps>(), {
  modelValue: undefined,
  readonly: false,
  disabled: false,
  invalid: false,
  class: undefined,
})

defineSlots<{
  extra?: (props: { option: RadioCardGroupOption, selected: boolean }) => any
}>()

const isInvalid = useFormItemInvalid(() => props.invalid)
const formItemAttrs = useFormItemControl({ labelable: false })

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const model = computed({
  get: () => props.modelValue,
  set: value => {
    if (!props.disabled && !props.readonly && value !== undefined) emit('update:modelValue', value)
  },
})

// Cards select on click (labels forward clicks to the radio items) and arrow
// keys move the roving selection, so guard both on the label so extra controls stay independent.
function handleClickCapture (event: Event) {
  if (props.readonly) {
    event.preventDefault()
    event.stopPropagation()
  }
}

function handleKeydownCapture (event: KeyboardEvent) {
  if (props.readonly && event.key.startsWith('Arrow')) {
    event.preventDefault()
    event.stopPropagation()
  }
}

const mergedClass = computed(() => cn('gap-3', props.class))

const cardClass = (option: RadioCardGroupOption) =>
  cn(
    'rounded-lg border-border border transition-colors',
    model.value === option.value && 'border-primary',
    props.disabled && 'cursor-not-allowed',
    option.disabled
      ? 'cursor-not-allowed opacity-50'
      : !props.readonly && !props.disabled && 'hover:bg-accent/50',
    isInvalid.value && 'border-destructive',
  )
</script>

<template>
  <ShadcnRadioGroup
    v-model="model"
    class="choice-control"
    v-bind="{ ...formItemAttrs($attrs), ...formControlAttrs(disabled, readonly) }"
    :disabled="disabled"
    :class="mergedClass"
    :aria-readonly="readonly || undefined"
  >
    <div
      v-for="option in options"
      :key="option.value"
      v-bind="formControlAttrs(option.disabled)"
      :class="cardClass(option)"
    >
      <label
        class="gap-3 px-4 py-3 flex items-center"
        :class="!readonly && !disabled && !option.disabled && 'cursor-pointer'"
        @click.capture="handleClickCapture"
        @keydown.capture="handleKeydownCapture"
      >
        <ShadcnRadioGroupItem
          :value="option.value"
          :disabled="option.disabled"
          :aria-invalid="isInvalid || undefined"
        />
        <div class="gap-0.5 grid flex-1">
          <span class="text-sm font-medium">
            {{ option.title }}
          </span>
          <span
            v-if="option.description"
            class="text-xs text-muted-foreground"
          >
            {{ option.description }}
          </span>
        </div>
      </label>
      <div
        v-if="$slots.extra"
        class="
          px-4 pb-3 ps-11
          empty:hidden
        "
      >
        <slot
          name="extra"
          :option="option"
          :selected="model === option.value"
        />
      </div>
    </div>
  </ShadcnRadioGroup>
</template>
