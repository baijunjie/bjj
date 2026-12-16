<script setup lang="ts" generic="TData extends Record<string, any>">
import type { AsyncDataTableFetchParams, AsyncDataTableProps } from './types'

interface AsyncDataTablePagination {
  page: number
  size: number
  total: number
}

const props = withDefaults(defineProps<AsyncDataTableProps<TData>>(), {
  autoFetch: true,
  columns: () => [],
  filters: undefined,
  showTopToolbar: undefined,
  topToolbarThreshold: 50,
  showBottomToolbar: true,
  pageSizeOptions: () => [ 10, 20, 50, 100 ],
  showPagination: true,
  selectable: false,
  rowSelectable: undefined,
  selectOnRowClick: false,
  active: null,
  clickable: false,
  rowClickable: undefined,
  hoverable: true,
  batchActions: () => [],
  selection: () => [],
})

const emit = defineEmits<{
  'update:filters': [filters: Record<string, any>]
  'update:selection': [value: TData[]]
  'rowClick': [row: TData, index: number, event: MouseEvent]
}>()

defineSlots<{
  toolbar?: () => any
  empty?: () => any
  [key: string]: ((props: any) => any) | undefined
}>()

const { t } = useI18n()
const T = useTranslations('components.ui.AsyncDataTable')
const { isMobile } = useDevice()

// -- Selection --

const selectionValue = computed(() => props.selection ?? [])

function onSelectionChange (value: TData | TData[] | null) {
  emit('update:selection', Array.isArray(value) ? value : value ? [ value ] : [])
}

// A fetch replaces the rows on screen — a different page, a different filter,
// or fresh objects for the same records — so nothing picked before it can
// still be pointed at. Cleared alongside the rows, in the same tick, so the
// checkboxes and the batch-action count never disagree about what's selected.
function clearSelection () {
  if (selectionValue.value.length) emit('update:selection', [])
}

// -- Internal state --

const loading = ref(false)
const internalData = ref<TData[]>([]) as Ref<TData[]>
const errored = ref(false)
const requestVersion = ref(0)
// Gates the filters watcher so `autoFetch=false` isn't bypassed.
const started = ref(false)

const pagination = ref<AsyncDataTablePagination>({
  page: Number(props.filters?.page) || 1,
  size: Number(props.filters?.size) || props.pageSizeOptions[0] || 10,
  total: 0,
})

const sortState = ref<{ sortBy: string | null, sortOrder: number | null }>({
  sortBy: normalizeSortBy(props.filters?.sortBy),
  sortOrder: normalizeSortOrder(props.filters?.sortOrder),
})

// -- Computed --

const showSelectionColumn = computed(() => props.selectable || props.batchActions.length > 0)
const selectedCount = computed(() => props.selection?.length ?? 0)
const hasBatchActions = computed(() => props.batchActions.length > 0)
const batchActionsDisabled = computed(() => selectedCount.value === 0)

const hasPaginationData = computed(() => pagination.value.total > 0)

const shouldShowTopToolbar = computed(() => {
  if (props.showTopToolbar !== undefined) return props.showTopToolbar
  return pagination.value.size >= props.topToolbarThreshold
})

const shouldShowBottomToolbar = computed(() => props.showBottomToolbar)

const batchMenuItems = computed<DropdownItem[]>(() =>
  props.batchActions.map(item => {
    if (item.type === 'separator' || item.type === 'label') {
      return item
    }
    const { action, disabled, ...rest } = item
    return {
      ...rest,
      disabled: disabled || batchActionsDisabled.value,
      command: () => action?.(props.selection ?? []),
    }
  }),
)

// -- Helpers --

function getFilters (overrides?: Record<string, any>): Record<string, any> {
  return {
    ...(props.filters ?? {}),
    ...overrides,
    page: pagination.value.page,
    size: pagination.value.size,
    sortBy: sortState.value.sortBy,
    sortOrder: sortState.value.sortOrder,
  }
}

// Isolate the caller-owned part of `filters`; the component-owned keys are
// compared by value instead (see the filters watcher).
function getExternalFilters (filters: Record<string, any> | undefined) {
  if (!filters) return {}
  const { page, size, sortBy, sortOrder, ...rest } = filters
  return rest
}

function normalizeSortBy (value: unknown): string | null {
  return value ? String(value) : null
}

function normalizeSortOrder (value: unknown): number | null {
  return value ? Number(value) : null
}

// Incoming shape of the component-owned keys. A query string hands numbers back
// as strings and drops null keys, so values are coerced before they're compared:
// that's what keeps our own emits inert when they return through v-model.
// An absent key means "unspecified — keep what we have"; `sortBy: null` clears
// the sort, while a missing `page` / `size` has no such meaning.
function normalizeFilters (filters: Record<string, any> | undefined) {
  const bag = filters ?? {}
  return {
    page: bag.page == null ? pagination.value.page : Number(bag.page) || 1,
    size: bag.size == null ? pagination.value.size : Number(bag.size) || pagination.value.size,
    sortBy: bag.sortBy === undefined ? sortState.value.sortBy : normalizeSortBy(bag.sortBy),
    sortOrder: bag.sortOrder === undefined ? sortState.value.sortOrder : normalizeSortOrder(bag.sortOrder),
    external: JSON.stringify(getExternalFilters(bag)),
  }
}

function buildFetchParams (): AsyncDataTableFetchParams {
  const filters = getFilters()
  const { page, size, ...rest } = filters
  return {
    offset: (Number(page) - 1) * Number(size),
    limit: Number(size),
    ...rest,
  }
}

// -- Loading --

async function fetchData (page?: number, forceRefresh = false) {
  if (loading.value && !forceRefresh) return

  started.value = true
  const currentVersion = ++requestVersion.value

  if (page !== undefined) {
    pagination.value.page = page
  }

  errored.value = false
  loading.value = true
  try {
    const result = await props.fetchMethod(buildFetchParams())
    if (currentVersion !== requestVersion.value) return

    internalData.value = result.items as TData[]
    pagination.value.total = result.total
    clearSelection()
  } catch (error) {
    if (currentVersion !== requestVersion.value) return
    console.error('AsyncDataTable fetchData failed:', error)
    // Surface the failure via the empty-state slot rather than leaving the
    // previous page's rows on screen while the pagination already moved on.
    errored.value = true
    internalData.value = []
    clearSelection()
  } finally {
    if (currentVersion === requestVersion.value) loading.value = false
  }
}

function resetPagination (overrides?: Record<string, any>) {
  pagination.value.page = 1
  pagination.value.total = 0
  emit('update:filters', getFilters(overrides))
  fetchData(undefined, true)
}

// -- Event handlers --

function onPageChange (newPage: number) {
  pagination.value.page = newPage
  emit('update:filters', getFilters())
  fetchData()
}

function onPageSizeChange (newSize: number) {
  if (newSize === pagination.value.size) return
  pagination.value.size = newSize
  pagination.value.page = 1
  emit('update:filters', getFilters())
  fetchData(undefined, true)
}

// Batch sort updates: DataTable emits sortBy and sortOrder separately but synchronously
let sortUpdatePending = false

function onSortByUpdate (value: string | null) {
  sortState.value.sortBy = value
  scheduleAfterSort()
}

function onSortOrderUpdate (value: number | null) {
  sortState.value.sortOrder = value
  scheduleAfterSort()
}

function scheduleAfterSort () {
  if (sortUpdatePending) return
  sortUpdatePending = true
  nextTick(() => {
    sortUpdatePending = false
    pagination.value.page = 1
    emit('update:filters', getFilters())
    if (!started.value) return
    fetchData(1, true)
  })
}

// -- External filters --
// `filters` carries the whole query state, so incoming page / size / sort are
// adopted as well — that's what lets a toolbar panel drive sorting or paging.

let lastExternalFilters = JSON.stringify(getExternalFilters(props.filters))

watch(() => normalizeFilters(props.filters), incoming => {
  const externalChanged = incoming.external !== lastExternalFilters
  lastExternalFilters = incoming.external

  const pageChanged = incoming.page !== pagination.value.page
  const sizeChanged = incoming.size !== pagination.value.size
  const sortChanged = incoming.sortBy !== sortState.value.sortBy
    || incoming.sortOrder !== sortState.value.sortOrder
  if (!externalChanged && !pageChanged && !sizeChanged && !sortChanged) return

  // A different row set restarts at page 1, unless the same change also asked
  // for a specific page — restoring a bookmarked query, say.
  const rowSetChanged = externalChanged || sizeChanged || sortChanged
  if (sortChanged) sortState.value = { sortBy: incoming.sortBy, sortOrder: incoming.sortOrder }
  if (sizeChanged) pagination.value.size = incoming.size
  if (pageChanged) pagination.value.page = incoming.page
  else if (rowSetChanged) pagination.value.page = 1
  if (rowSetChanged) pagination.value.total = 0

  emit('update:filters', getFilters())
  if (!started.value) return
  fetchData(undefined, true)
})

// -- Expose --

defineExpose({
  data: internalData,
  fetchData,
  resetPagination,
})

// -- Lifecycle --

onMounted(() => {
  emit('update:filters', getFilters())
  if (props.autoFetch) fetchData()
})
</script>

<template>
  <div>
    <!-- Top toolbar -->
    <div
      v-if="shouldShowTopToolbar && (!!$slots.toolbar || hasBatchActions || (showPagination && hasPaginationData))"
      class="mb-4 gap-4 flex flex-wrap items-center justify-between"
    >
      <div class="gap-2 flex items-center">
        <Dropdown
          v-if="hasBatchActions"
          :menus="batchMenuItems"
          trigger="click"
        >
          <Button
            :variant="batchActionsDisabled ? 'outline' : 'default'"
            :size="isMobile ? 'md' : 'default'"
            :disabled="batchActionsDisabled"
          >
            {{ T('actions') }} ({{ selectedCount }})
            <Icon
              name="chevron-down"
              class="size-4"
            />
          </Button>
        </Dropdown>
        <slot name="toolbar" />
      </div>

      <Pagination
        v-if="showPagination"
        :page="pagination.page"
        :total="pagination.total"
        :pageSize="pagination.size"
        :pageSizeOptions
        :simple="isMobile"
        :size="isMobile ? 'sm' : 'default'"
        @update:page="onPageChange"
        @update:pageSize="onPageSizeChange"
      />
    </div>

    <!-- DataTable -->
    <DataTable
      :selection="selectionValue"
      :data="internalData"
      :columns
      :loading
      :selectionMode="showSelectionColumn ? 'multiple' : undefined"
      :rowSelectable
      :selectOnRowClick
      :active
      :clickable
      :rowClickable
      :hoverable
      :sortBy="sortState.sortBy"
      :sortOrder="sortState.sortOrder"
      @update:selection="onSelectionChange"
      @update:sortBy="onSortByUpdate"
      @update:sortOrder="onSortOrderUpdate"
      @rowClick="(row, i, e) => emit('rowClick', row as TData, i, e)"
    >
      <template
        v-for="name in Object.keys($slots).filter(n => n !== 'toolbar' && n !== 'empty')"
        :key="name"
        #[name]="slotData"
      >
        <slot
          :name="name"
          v-bind="slotData ?? {}"
        />
      </template>

      <template
        v-if="errored"
        #empty
      >
        <div class="gap-2 text-muted-foreground flex flex-col items-center">
          <Icon
            name="circle-alert"
            class="size-8"
          />
          <span class="text-sm">
            {{ T('loadFailed') }}
          </span>
          <Button
            variant="outline"
            size="md"
            @click="() => fetchData(undefined, true)"
          >
            {{ t('common.actions.retry') }}
          </Button>
        </div>
      </template>
      <template
        v-else-if="$slots.empty"
        #empty
      >
        <slot name="empty" />
      </template>
    </DataTable>

    <!-- Bottom toolbar -->
    <div
      v-if="shouldShowBottomToolbar && (!!$slots.toolbar || hasBatchActions || (showPagination && hasPaginationData))"
      class="mt-4 gap-4 flex flex-wrap items-center justify-between"
    >
      <div class="gap-2 flex items-center">
        <Dropdown
          v-if="hasBatchActions"
          :menus="batchMenuItems"
          trigger="click"
        >
          <Button
            :variant="batchActionsDisabled ? 'outline' : 'default'"
            :size="isMobile ? 'md' : 'default'"
            :disabled="batchActionsDisabled"
          >
            {{ T('actions') }} ({{ selectedCount }})
            <Icon
              name="chevron-down"
              class="size-4"
            />
          </Button>
        </Dropdown>
        <slot name="toolbar" />
      </div>

      <Pagination
        v-if="showPagination"
        :page="pagination.page"
        :total="pagination.total"
        :pageSize="pagination.size"
        :pageSizeOptions
        :simple="isMobile"
        :size="isMobile ? 'sm' : 'default'"
        @update:page="onPageChange"
        @update:pageSize="onPageSizeChange"
      />
    </div>
  </div>
</template>
