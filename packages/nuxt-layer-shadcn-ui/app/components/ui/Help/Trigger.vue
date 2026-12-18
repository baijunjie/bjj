<script setup lang="ts">
import { injectTooltipRootContext } from 'reka-ui'

const tooltip = injectTooltipRootContext()

function toggle () {
  // Use Reka's handlers so a pending hover timer cannot reopen a dismissed tooltip.
  if (tooltip.open.value) {
    tooltip.onClose()
  } else {
    tooltip.onOpen()
  }
}
</script>

<template>
  <button
    type="button"
    @click="toggle"
  >
    <slot />
  </button>
</template>
