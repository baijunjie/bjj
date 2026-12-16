<script setup lang="ts">
import { useLocale } from 'reka-ui'
import type { InputCurrencyProps } from './types'

const props = withDefaults(defineProps<InputCurrencyProps>(), {
  currency: 'USD',
  currencyDisplay: 'symbol',
})

const model = defineModel<number>()
const locale = useLocale(toRef(props, 'locale'))
const plain = computed(() => props.variant === 'plain')
const currencyOptions = computed<Intl.NumberFormatOptions>(() => ({
  style: 'currency',
  currency: props.currency,
  currencyDisplay: props.currencyDisplay,
}))

const formatter = computed(() => new Intl.NumberFormat(locale.value, currencyOptions.value))
const digits = computed(() => formatter.value.resolvedOptions().minimumFractionDigits ?? 0)
const defaultStep = computed(() => 1 / (10 ** digits.value))

// Keep the currency's precision even when only the number is editable.
const formatOptions = computed<Intl.NumberFormatOptions>(() => plain.value
  ? { minimumFractionDigits: digits.value, maximumFractionDigits: digits.value }
  : currencyOptions.value)

// Currency names can be pluralized, and some locales put the symbol last.
const unit = computed(() => {
  const parts = formatter.value.formatToParts(model.value ?? 0)
  const index = parts.findIndex(part => part.type === 'currency')
  return {
    text: parts[index]?.value,
    prefix: index < parts.findIndex(part => part.type === 'integer'),
  }
})
</script>

<template>
  <InputNumber
    v-model="model"
    :variant="variant"
    :locale="locale"
    :formatOptions="formatOptions"
    :min="0"
    :step="defaultStep"
    @beforeinput.capture="!plain && guardSymbolDeletion($event)"
  >
    <template
      v-if="plain && unit.prefix"
      #prefix
    >
      {{ unit.text }}
    </template>
    <template
      v-if="(plain && !unit.prefix) || $slots.suffix"
      #suffix
    >
      <span v-if="plain && !unit.prefix">
        {{ unit.text }}
      </span>
      <slot name="suffix" />
    </template>
  </InputNumber>
</template>
