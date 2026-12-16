<script setup lang="ts">
import {
  PinInput,
  PinInputGroup,
  PinInputSlot,
} from '../../shadcn/pin-input'
import type { InputOtpProps } from './types'

const props = withDefaults(defineProps<InputOtpProps>(), {
  modelValue: '',
  length: 6,
  size: undefined,
  rounded: false,
  readonly: false,
  disabled: false,
  invalid: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'complete': [value: string]
}>()

const isInvalid = useFormItemInvalid(() => props.invalid)

function handleComplete (values: string[]) {
  emit('complete', values.join(''))
}

// The native readonly attribute blocks typing, but PinInput
// mutates the model directly on Backspace/Delete, so intercept them here
function handleKeydownCapture (event: KeyboardEvent) {
  if (props.readonly && (event.key === 'Backspace' || event.key === 'Delete')) {
    event.preventDefault()
    event.stopPropagation()
  }
}

// PinInput distributes a paste across slots even on native readonly inputs.
function handlePasteCapture (event: ClipboardEvent) {
  if (props.readonly) event.stopPropagation()
}

function handleUpdate (value: string[]) {
  if (props.disabled || props.readonly) return
  emit('update:modelValue', value.join(''))
}

</script>

<template>
  <PinInput
    :modelValue="modelValue.split('')"
    :disabled="disabled"
    v-bind="formControlAttrs(disabled, readonly)"
    :data-control-size="size"
    @paste.capture="handlePasteCapture"
    @update:modelValue="handleUpdate"
    @complete="handleComplete"
    @keydown.capture="handleKeydownCapture"
  >
    <PinInputGroup>
      <PinInputSlot
        v-for="(_, index) in length"
        :key="index"
        :index="index"
        :readonly="readonly || undefined"
        :disabled="disabled || readonly"
        :aria-invalid="isInvalid || undefined"
        :class="[
          `
            size-(--control-height) text-(length:--control-font-size)
            leading-(--control-line-height)
          `,
          rounded && `
            first:rounded-l-full
            last:rounded-r-full
          `,
        ]"
      />
    </PinInputGroup>
  </PinInput>
</template>
