<script setup lang="ts">
import { useLocale } from 'reka-ui'
import type { InputPercentProps } from './types'

const props = withDefaults(defineProps<InputPercentProps>(), {
  min: 0,
  max: 1,
  step: 0.01,
})

const model = defineModel<number>()
const locale = useLocale(toRef(props, 'locale'))
const plain = computed(() => props.variant === 'plain')
const percentSign = computed(() => new Intl.NumberFormat(locale.value, { style: 'percent' })
  .formatToParts(1).find(part => part.type === 'percentSign')?.value ?? '%')

// Intl scales fractions for the stepper. The plain field edits percentage
// points directly, but the public model and bounds are still fractions.
const scale = computed(() => plain.value ? 100 : 1)
const displayValue = computed({
  get: () => model.value == null ? undefined : model.value * scale.value,
  set: (value: number | undefined) => {
    model.value = value == null ? undefined : value / scale.value
  },
})
</script>

<template>
  <InputNumber
    v-model="displayValue"
    :variant="variant"
    :locale="locale"
    :formatOptions="plain ? { maximumFractionDigits: 0 } : { style: 'percent' }"
    :step="step * scale"
    :min="min * scale"
    :max="max * scale"
    :name="plain ? undefined : name"
    :disabled="disabled"
    @beforeinput.capture="!plain && guardSymbolDeletion($event)"
  >
    <template
      v-if="plain || $slots.suffix"
      #suffix
    >
      <span v-if="plain">
        {{ percentSign }}
      </span>
      <slot name="suffix" />
      <input
        v-if="plain && name"
        type="hidden"
        :name="name"
        :disabled="disabled"
        :value="model"
      >
    </template>
  </InputNumber>
</template>
