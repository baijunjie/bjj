import type { Meta, StoryObj } from '@storybook/vue3'
import type { AsyncDataTableBatchAction, AsyncDataTableFetchParams, AsyncDataTableFetchResult } from './types'
import type { DataTableColumn } from '../DataTable/types'
import { expect } from 'storybook/test'
import { useArgsModel } from '#storybook/argsModel'
import AsyncDataTable from './index.vue'

interface User {
  id: number
  name: string
  email: string
  role: string
  status: string
  amount: number
  createdAt: string
}

// Generate 85 mock users for pagination demo
const allUsers: User[] = Array.from({ length: 85 }, (_, i) => ({
  id: i + 1,
  name: `User ${i + 1}`,
  email: `user${i + 1}@example.com`,
  role: [ 'Admin', 'Editor', 'User' ][i % 3]!,
  status: i % 4 === 0 ? 'inactive' : 'active',
  amount: Math.round(Math.random() * 10000) / 100,
  createdAt: new Date(2024, 0, 1 + i).toISOString(),
}))

const columns: DataTableColumn[] = [
  { field: 'name', title: 'Name', width: '120px', sortable: true },
  { field: 'email', title: 'Email', minWidth: '200px' },
  { field: 'role', title: 'Role', width: '100px', sortable: true },
  { field: 'status', title: 'Status', width: '100px' },
  { field: 'amount', title: 'Amount', width: '120px', type: 'currency', sortable: true },
  { field: 'createdAt', title: 'Created', width: '140px', type: 'date' },
]

const sortableFields = columns.filter(column => column.sortable).map(column => column.field)

/** Simulated async fetch with filtering and sorting support */
function mockFetch (params: AsyncDataTableFetchParams): Promise<AsyncDataTableFetchResult<User>> {
  return new Promise(resolve => {
    setTimeout(() => {
      const data = [ ...allUsers ]

      if (params.role) {
        data.splice(0, data.length, ...data.filter(u => u.role === params.role))
      }

      if (params.sortBy) {
        const order = params.sortOrder ?? 1
        data.sort((a, b) => {
          const av = a[params.sortBy as keyof User]
          const bv = b[params.sortBy as keyof User]
          if (av! < bv!) return -1 * order
          if (av! > bv!) return 1 * order
          return 0
        })
      }

      const items = data.slice(params.offset, params.offset + params.limit)
      resolve({ items, total: data.length })
    }, 500)
  })
}

const batchActions: AsyncDataTableBatchAction<User>[] = [
  {
    label: 'Delete',
    icon: 'trash-2',
    color: 'danger',
    action: items => console.debug(`Delete ${items.length} items`),
  },
  {
    label: 'Export',
    icon: 'download',
    action: items => console.debug(`Export ${items.length} items`),
  },
]

const meta = {
  title: 'UI/AsyncDataTable',
  component: AsyncDataTable as any,
  argTypes: {
    columns: { control: 'object' },
    fetchMethod: { control: false },
    autoFetch: { control: 'boolean' },
    filters: { control: 'object' },
    showTopToolbar: { control: 'boolean' },
    topToolbarThreshold: { control: 'number' },
    showBottomToolbar: { control: 'boolean' },
    pageSizeOptions: { control: 'object' },
    showPagination: { control: 'boolean' },
    selectable: { control: 'boolean' },
    rowSelectable: { control: false },
    selectOnRowClick: { control: 'boolean' },
    active: { control: false },
    clickable: { control: 'boolean' },
    rowClickable: { control: false },
    hoverable: { control: 'boolean' },
    batchActions: { control: 'object' },
    selection: { control: 'object' },
  },
  args: {
    columns,
    fetchMethod: mockFetch,
    autoFetch: true,
    filters: undefined,
    showTopToolbar: undefined,
    topToolbarThreshold: 50,
    showBottomToolbar: true,
    pageSizeOptions: [ 10, 20, 50 ],
    showPagination: true,
    selectable: false,
    rowSelectable: undefined,
    selectOnRowClick: false,
    active: null,
    clickable: false,
    rowClickable: undefined,
    hoverable: true,
    batchActions: [],
    selection: [],
  },
  render: args => {
    const onUpdateFilters = useArgsModel('filters')
    return {
      components: { AsyncDataTable },
      setup: () => ({ args, onUpdateFilters }),
      template: '<AsyncDataTable v-bind="args" @update:filters="onUpdateFilters" />',
    }
  },
} satisfies Meta<typeof AsyncDataTable>

export default meta
type Story = StoryObj<typeof meta>

const noControls = { controls: { disable: true }} satisfies Story['parameters']

/** Async fetch with pagination, sorting, page size selector */
export const Default: Story = {}

/** Highlight a fetched row without enabling selection. */
export const Active: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <AsyncDataTable :columns :fetchMethod="mockFetch" :active="allUsers[1]" />
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { AsyncDataTable },
    setup: () => ({ columns, mockFetch, active: allUsers[1] }),
    template: '<AsyncDataTable :columns :fetchMethod="mockFetch" :active />',
  }),
  play: async ({ canvas }) => {
    const active = await canvas.findByText('User 2')
    await expect(active.closest('tr')).toHaveAttribute('data-state', 'selected')
    await expect(canvas.getByText('User 1').closest('tr')).not.toHaveAttribute('data-state')
  },
}

/** Batch actions with row selection and dual toolbars */
export const WithBatchActions: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <AsyncDataTable
    :columns="columns"
    :fetchMethod="mockFetch"
    :batchActions="batchActions"
    v-model:selection="selection"
    showTopToolbar
  />
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { AsyncDataTable },
    setup () {
      const selection = ref<User[]>([])
      return { columns, mockFetch, selection, batchActions }
    },
    template: `
      <AsyncDataTable
        :columns="columns"
        :fetchMethod="mockFetch"
        :batchActions="batchActions"
        v-model:selection="selection"
        showTopToolbar
      />
      <div class="mt-2 text-sm text-muted-foreground">
        Selected: {{ selection.length > 0 ? selection.map(r => r.name).join(', ') : 'none' }}
      </div>
    `,
  }),
}

/** `rowClickable` gates `rowClick` per row: inactive rows here neither emit it nor show the pointer cursor. A click that ends a text selection (e.g. copying an email) emits nothing either. */
export const RowClickable: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <AsyncDataTable
    :columns="columns"
    :fetchMethod="mockFetch"
    clickable
    :rowClickable="row => row.status === 'active'"
    @rowClick="row => lastClicked = row"
  />
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { AsyncDataTable },
    setup () {
      const lastClicked = ref<User | null>(null)
      const rowClickable = (row: User) => row.status === 'active'
      return { columns, mockFetch, lastClicked, rowClickable }
    },
    template: `
      <div class="w-full">
        <AsyncDataTable
        :columns="columns"
        :fetchMethod="mockFetch"
          clickable
          :rowClickable="rowClickable"
          @rowClick="row => lastClicked = row"
        />
        <div class="mt-2 text-sm text-muted-foreground">
          Last clicked: {{ lastClicked?.name ?? 'none' }}
        </div>
      </div>
    `,
  }),
}

/** `selectOnRowClick` lets a click anywhere on a row toggle its selection, not just the checkbox cell. */
export const SelectOnRowClick: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <AsyncDataTable
    :columns="columns"
    :fetchMethod="mockFetch"
    v-model:selection="selection"
    selectable
    selectOnRowClick
  />
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { AsyncDataTable },
    setup () {
      const selection = ref<User[]>([])
      return { columns, mockFetch, selection }
    },
    template: `
      <AsyncDataTable
        :columns="columns"
        :fetchMethod="mockFetch"
        v-model:selection="selection"
        selectable
        selectOnRowClick
      />
      <div class="mt-2 text-sm text-muted-foreground">
        Selected: {{ selection.length > 0 ? selection.map(r => r.name).join(', ') : 'none' }}
      </div>
    `,
  }),
}

/** `rowSelectable` locks individual rows out of selection: their checkbox is disabled and "select all" skips them. */
export const DisabledRows: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <AsyncDataTable
    :columns="columns"
    :fetchMethod="mockFetch"
    :rowSelectable="row => row.status === 'active'"
    v-model:selection="selection"
    selectable
  />
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { AsyncDataTable },
    setup () {
      const selection = ref<User[]>([])
      const rowSelectable = (row: User) => row.status === 'active'
      return { columns, mockFetch, selection, rowSelectable }
    },
    template: `
      <AsyncDataTable
        :columns="columns"
        :fetchMethod="mockFetch"
        :rowSelectable="rowSelectable"
        v-model:selection="selection"
        selectable
      />
      <div class="mt-2 text-sm text-muted-foreground">
        Selected: {{ selection.length > 0 ? selection.map(r => r.name).join(', ') : 'none' }}
      </div>
    `,
  }),
}

/** `v-model:filters` holds the whole query state: `page` / `size` / `sortBy` / `sortOrder` live in the same bag as the caller's own filters, so an external panel drives sorting while the table writes its paging and header sorting back. */
export const FiltersModel: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <select v-model="filters.role">
    <option value="">All</option>
    <option value="Admin">Admin</option>
    <option value="Editor">Editor</option>
    <option value="User">User</option>
  </select>
  <select v-model="filters.sortBy">
    <option :value="null">none</option>
    <option v-for="f in sortableFields" :key="f" :value="f">{{ f }}</option>
  </select>
  <select v-model="filters.sortOrder">
    <option :value="null">none</option>
    <option :value="1">asc</option>
    <option :value="-1">desc</option>
  </select>
  <input v-model="filters.page" type="number" min="1">
  <AsyncDataTable
    :columns="columns"
    :fetchMethod="mockFetch"
    v-model:filters="filters"
  />
</template>

<script setup>
const filters = ref({ role: '', sortBy: null, sortOrder: null })
</script>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { AsyncDataTable },
    setup () {
      const filters = ref<Record<string, any>>({ role: '', sortBy: null, sortOrder: null })
      return { columns, mockFetch, sortableFields, filters }
    },
    template: `
      <div class="space-y-3">
        <div class="gap-3 text-sm flex flex-wrap items-center">
          <label class="gap-2 flex items-center">
            Role:
            <select
              v-model="filters.role"
              class="px-2 py-1 border rounded"
            >
              <option value="">All</option>
              <option value="Admin">Admin</option>
              <option value="Editor">Editor</option>
              <option value="User">User</option>
            </select>
          </label>
          <label class="gap-2 flex items-center">
            Sort by:
            <select
              v-model="filters.sortBy"
              class="px-2 py-1 border rounded"
            >
              <option :value="null">none</option>
              <option v-for="f in sortableFields" :key="f" :value="f">{{ f }}</option>
            </select>
          </label>
          <label class="gap-2 flex items-center">
            Order:
            <select
              v-model="filters.sortOrder"
              class="px-2 py-1 border rounded"
            >
              <option :value="null">none</option>
              <option :value="1">asc</option>
              <option :value="-1">desc</option>
            </select>
          </label>
          <label class="gap-2 flex items-center">
            Page:
            <input
              v-model="filters.page"
              type="number"
              min="1"
              class="px-2 py-1 w-16 border rounded"
            >
          </label>
        </div>
        <AsyncDataTable
          :columns="columns"
          :fetchMethod="mockFetch"
          v-model:filters="filters"
        />
        <pre class="text-xs text-muted-foreground">{{ filters }}</pre>
      </div>
    `,
  }),
}

/** Custom toolbar slot with action button */
export const WithCustomToolbar: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <AsyncDataTable :columns="columns" :fetchMethod="mockFetch" showTopToolbar>
    <template #toolbar>
      <button class="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground">
        + Add User
      </button>
    </template>
  </AsyncDataTable>
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { AsyncDataTable },
    setup: () => ({ columns, mockFetch }),
    template: `
      <AsyncDataTable
        :columns="columns"
        :fetchMethod="mockFetch"
        showTopToolbar
      >
        <template #toolbar>
          <button class="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground">
            + Add User
          </button>
        </template>
      </AsyncDataTable>
    `,
  }),
}

/** First page loads, but switching to any later page rejects — to inspect how the table behaves when only a follow-up fetch fails. */
export const Errored: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <AsyncDataTable
    :columns="columns"
    :fetchMethod="failingAfterFirst"
  />
</template>

<script setup>
function failingAfterFirst (params) {
  if (params.offset === 0) return mockFetch(params)
  return Promise.reject(new Error('mocked failure'))
}
</script>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { AsyncDataTable },
    setup () {
      const failingAfterFirst = (params: AsyncDataTableFetchParams): Promise<AsyncDataTableFetchResult<User>> => {
        if (params.offset === 0) return mockFetch(params)
        return new Promise((_, reject) => setTimeout(() => reject(new Error('mocked failure')), 500))
      }
      return { columns, failingAfterFirst }
    },
    template: `
      <AsyncDataTable
        :columns="columns"
        :fetchMethod="failingAfterFirst"
      />
    `,
  }),
}
