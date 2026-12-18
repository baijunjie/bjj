<script setup lang="ts">
import type { HelpProps } from './types'
import HelpTrigger from './Trigger.vue'

defineOptions({ inheritAttrs: false })

const T = useTranslations('components.ui.Help')

const props = withDefaults(defineProps<HelpProps>(), {
  ariaLabel: undefined,
  text: undefined,
  position: 'top',
  class: undefined,
})

defineSlots<{
  default?: () => any
}>()

const mergedClass = computed(() =>
  cn(
    `
      text-muted-foreground
      hover:text-foreground
      focus-visible:outline-ring
      flex items-center justify-center rounded-full transition-colors
      focus-visible:outline-2 focus-visible:outline-offset-2
    `,
    props.class,
  ),
)
</script>

<template>
  <Tooltip
    :text="text"
    :position="position"
    disableClosingTrigger
    :openOnTouch="false"
  >
    <HelpTrigger
      v-bind="$attrs"
      :class="mergedClass"
      :aria-label="ariaLabel || T('label')"
      :disabled="!text"
    >
      <slot>
        <Icon
          name="circle-question-mark"
          class="cursor-help"
        />
      </slot>
    </HelpTrigger>
  </Tooltip>
</template>
