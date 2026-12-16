<script setup lang="ts">
// Reka adds a tab stop to the group even when its radio buttons are inert.
// Keep the labels selectable without letting the group itself take focus.
defineOptions({ inheritAttrs: false })
</script>

<template>
  <div
    v-bind="$attrs"
    :tabindex="undefined"
  >
    <slot />
  </div>
</template>
