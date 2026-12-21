<script setup lang="ts" generic="V extends string | number">
import { useResizeObserver } from '@vueuse/core'
import type { SelectOption } from './types'
import Tag from '../Tag/index.vue'

const props = defineProps<{ options: SelectOption<V>[], blocked?: boolean }>()
const emit = defineEmits<{ remove: [value: V]}>()
const T = useTranslations('components.ui.Tag')
const row = useTemplateRef('row')
const count = ref(props.options.length)
const tags = useTemplateRef('tags')

// Hidden tags stay measurable, including after a font or container resize.
function measure () {
  const el = row.value
  if (!el) return
  const gap = parseFloat(getComputedStyle(el).columnGap) || 0
  const widths = Array.from(el.children, child => child.getBoundingClientRect().width)
  const counter = widths.pop() ?? 0
  let width = widths.reduce((sum, w) => sum + w + gap, 0) - gap
  let n = widths.length
  if (width > el.clientWidth) {
    width += gap + counter
    while (n && width > el.clientWidth) width -= widths[--n]! + gap
  }
  count.value = n
}

useResizeObserver(row, measure)
useResizeObserver(() => tags.value?.map(tag => tag?.$el as HTMLElement | undefined) ?? [], measure)
onUpdated(measure)
</script>

<template>
  <span
    ref="row"
    class="min-w-0 gap-1 relative flex flex-1 items-center overflow-hidden"
  >
    <Tag
      v-for="(option, index) in options"
      :key="option.value"
      ref="tags"
      size="sm"
      class="shrink-0"
      :class="{ 'invisible absolute': index >= count }"
      :closable="!blocked && !option.disabled"
      :closeLabel="T('remove') + ' ' + option.label"
      @close="$event.stopPropagation(); emit('remove', option.value)"
    >
      {{ option.label }}
    </Tag>
    <span
      class="text-xs shrink-0 tabular-nums"
      :class="{ 'invisible absolute': count >= options.length }"
      :title="options.slice(count).map(option => option.label).join(', ')"
    >
      +{{ options.length - count || options.length }}
    </span>
  </span>
</template>
