<script setup lang="ts">
import { SidebarTrigger } from '../../shadcn/sidebar'
import { useSidebarToggleLabel } from './utils'

const toggleLabel = useSidebarToggleLabel()
</script>

<template>
  <SidebarTrigger :aria-label="toggleLabel" />
</template>
