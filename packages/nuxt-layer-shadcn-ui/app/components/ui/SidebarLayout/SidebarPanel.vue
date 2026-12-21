<script setup lang="ts">
import { Sheet, SheetContent, SheetTitle } from '../../shadcn/sheet'
import { Sidebar, SidebarRail } from '../../shadcn/sidebar'
import { SIDEBAR_WIDTH_MOBILE, useSidebar } from '../../shadcn/sidebar/utils'
import type { SidebarLayoutProps } from './types'
import { useSidebarToggleLabel } from './utils'

defineProps<Pick<SidebarLayoutProps, 'embedded' | 'variant' | 'collapsible'>>()

const { isMobile, openMobile, setOpenMobile } = useSidebar()
const toggleLabel = useSidebarToggleLabel()
const T = useTranslations('components.ui.AdminLayout')
</script>

<template>
  <Sheet
    v-if="isMobile && !embedded && collapsible !== 'none'"
    :open="openMobile"
    @update:open="setOpenMobile"
  >
    <SheetContent
      data-sidebar="sidebar"
      data-slot="sidebar"
      data-mobile="true"
      side="left"
      :aria-describedby="undefined"
      :style="{ '--sidebar-width': SIDEBAR_WIDTH_MOBILE }"
      class="bg-sidebar text-sidebar-foreground w-(--sidebar-width) p-0 [&>button]:hidden"
    >
      <SheetTitle class="sr-only">
        {{ T('sidebarTitle') }}
      </SheetTitle>
      <div class="flex h-full w-full flex-col">
        <slot />
      </div>
    </SheetContent>
  </Sheet>
  <Sidebar
    v-else
    :variant="variant"
    :collapsible="embedded ? 'none' : collapsible"
    :class="embedded ? 'shrink-0 border-r' : undefined"
  >
    <slot />
    <SidebarRail
      v-if="!embedded"
      :aria-label="toggleLabel"
      :title="undefined"
    />
  </Sidebar>
</template>
