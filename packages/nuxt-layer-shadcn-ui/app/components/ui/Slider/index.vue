<script setup lang="ts">
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from 'reka-ui'
import type { SliderProps } from './types'

const props = withDefaults(defineProps<SliderProps>(), {
  modelValue: () => [ 0 ],
})

const emit = defineEmits<{ 'update:modelValue': [value: number | number[]]}>()

// Reka models both single values and ranges as arrays.
const isSingleValue = computed(() => typeof props.modelValue === 'number')

const internalModel = computed({
  get: () => {
    if (typeof props.modelValue === 'number') return [ props.modelValue ]
    return props.modelValue ?? [ 0 ]
  },
  set: (value: number[]) => {
    if (props.disabled || props.readonly) return
    emit('update:modelValue', isSingleValue.value ? (value[0] ?? 0) : value)
  },
})

// Reka changes the value on pointer drag/track click and on thumb key
// presses, so guard both event types in the capture phase when readonly
function handlePointerdownCapture (event: Event) {
  if (props.readonly) {
    event.preventDefault()
    event.stopPropagation()
  }
}

const valueChangeKeys = [ 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown' ]

function handleKeydownCapture (event: KeyboardEvent) {
  if (props.readonly && valueChangeKeys.includes(event.key)) {
    event.preventDefault()
    event.stopPropagation()
  }
}
</script>

<template>
  <SliderRoot
    v-slot="{ modelValue: values }"
    v-model="internalModel"
    data-slot="slider"
    :disabled="disabled"
    v-bind="formControlAttrs(disabled, readonly)"
    :data-readonly="readonly ? '' : undefined"
    :class="cn(`
      relative flex w-full touch-none items-center select-none
      data-[disabled]:opacity-50
      data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44
      data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col
    `, props.class)"
    @pointerdown.capture="handlePointerdownCapture"
    @keydown.capture="handleKeydownCapture"
  >
    <SliderTrack
      data-slot="slider-track"
      class="
        bg-muted relative grow overflow-hidden rounded-full
        data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full
        data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5
      "
    >
      <SliderRange
        data-slot="slider-range"
        class="
          bg-primary absolute
          data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full
        "
      />
    </SliderTrack>
    <SliderThumb
      v-for="(_, index) in values"
      :key="index"
      data-slot="slider-thumb"
      :aria-disabled="disabled || undefined"
      :aria-readonly="readonly || undefined"
      class="
        bg-white border-primary ring-ring/50 block size-4 shrink-0
        rounded-full border shadow-sm transition-[color,box-shadow]
        hover:ring-4 focus-visible:ring-4 focus-visible:outline-hidden
        disabled:pointer-events-none disabled:opacity-50
      "
    />
  </SliderRoot>
</template>
