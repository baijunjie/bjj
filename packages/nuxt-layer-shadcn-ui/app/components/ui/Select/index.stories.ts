import type { Meta, StoryObj } from '@storybook/vue3'
import { expect, userEvent, waitFor } from 'storybook/test'
import EventLog from '#storybook/EventLog.vue'
import { useArgsModel } from '#storybook/argsModel'
import Select from './index.vue'

const sizes = [ 'xs', 'sm', 'md', 'default', 'lg' ] as const

const frameworks = [
  { label: 'React', value: 'react' },
  { label: 'Vue', value: 'vue' },
  { label: 'Angular', value: 'angular' },
  { label: 'Svelte', value: 'svelte' },
]

const withDisabled = [
  { label: 'React', value: 'react' },
  { label: 'Vue', value: 'vue' },
  { label: 'Angular', value: 'angular', disabled: true },
  { label: 'Svelte', value: 'svelte' },
]

const manyOptions = Array.from({ length: 50 }, (_, i) => ({
  label: `Option ${i + 1}`,
  value: `option-${i + 1}`,
}))

const withGroups = [
  { label: 'React', value: 'react', group: 'Frontend' },
  { label: 'Vue', value: 'vue', group: 'Frontend' },
  { label: 'Angular', value: 'angular', group: 'Frontend' },
  { label: 'Node.js', value: 'node', group: 'Backend' },
  { label: 'Django', value: 'django', group: 'Backend' },
  { label: 'Rails', value: 'rails', group: 'Backend' },
]

const meta = {
  title: 'UI/Select',
  component: Select as any,
  argTypes: {
    modelValue: { control: 'text' },
    placeholder: { control: 'text' },
    size: { control: 'select', options: sizes },
    rounded: { control: 'boolean' },
    readonly: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
    loading: { control: 'boolean' },
    clearable: { control: 'boolean' },
    filter: { control: 'boolean' },
    multiple: { control: 'boolean' },
    searchPlaceholder: { control: 'text' },
    emptyText: { control: 'text' },
  },
  args: {
    modelValue: undefined,
    placeholder: 'Select an option',
    size: 'default',
    rounded: false,
    readonly: false,
    disabled: false,
    invalid: false,
    loading: false,
    clearable: true,
    filter: false,
    multiple: false,
    searchPlaceholder: '',
    emptyText: '',
  },
  render: args => {
    const onUpdate = useArgsModel()
    return {
      components: { Select },
      setup: () => ({ args, onUpdate, frameworks }),
      template: `
        <div class="max-w-sm">
          <Select v-bind="args" :options="frameworks" @update:modelValue="onUpdate" />
          <div class="mt-2 text-sm text-muted-foreground">Selected: {{ args.modelValue ?? 'none' }}</div>
        </div>
      `,
    }
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const noControls = { controls: { disable: true }} satisfies Story['parameters']

export const Default: Story = {}

export const WithFilter: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <Select
    v-model="value"
    :options="manyOptions"
    placeholder="Search and select"
    filter
  />
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { Select },
    setup () {
      const value = ref<string>()
      return { value, manyOptions }
    },
    template: `
      <div class="max-w-sm">
        <Select
          v-model="value"
          :options="manyOptions"
          placeholder="Search and select"
          filter
        />
        <div class="mt-2 text-sm text-muted-foreground">Selected: {{ value ?? 'none' }}</div>
      </div>
    `,
  }),
}

export const Multiple: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <Select
    v-model="value"
    :options="frameworks"
    placeholder="Select frameworks"
    multiple
  />
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { Select },
    setup () {
      const value = ref<string[]>([])
      return { value, frameworks }
    },
    template: `
      <div class="max-w-sm">
        <Select
          v-model="value"
          :options="frameworks"
          placeholder="Select frameworks"
          multiple
        />
        <div class="mt-2 text-sm text-muted-foreground">Selected: {{ value.length > 0 ? value.join(', ') : 'none' }}</div>
      </div>
    `,
  }),
}

export const WithDisabledOptions: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <Select
    :options="withDisabled"
    placeholder="Select a framework"
  />
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { Select },
    setup () {
      return { withDisabled }
    },
    template: `
      <div class="max-w-sm">
        <Select
          :options="withDisabled"
          placeholder="Select a framework"
        />
      </div>
    `,
  }),
}

export const Scrollable: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <Select
    v-model="value"
    :options="manyOptions"
    placeholder="Select an option"
  />
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { Select },
    setup () {
      const value = ref<string>()
      return { value, manyOptions }
    },
    template: `
      <div class="max-w-sm">
        <Select
          v-model="value"
          :options="manyOptions"
          placeholder="Select an option"
        />
        <div class="mt-2 text-sm text-muted-foreground">Selected: {{ value ?? 'none' }}</div>
      </div>
    `,
  }),
}

export const Grouped: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <Select
    v-model="value"
    :options="withGroups"
    placeholder="Select a framework"
  />
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { Select },
    setup () {
      const value = ref<string>()
      return { value, withGroups }
    },
    template: `
      <div class="max-w-sm">
        <Select
          v-model="value"
          :options="withGroups"
          placeholder="Select a framework"
        />
        <div class="mt-2 text-sm text-muted-foreground">Selected: {{ value ?? 'none' }}</div>
      </div>
    `,
  }),
}

export const Sizes: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <Select v-model="value" :options="options" size="sm" />
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { Select },
    setup: () => ({ sizes, frameworks, value: ref('nuxt') }),
    template: `
      <div class="space-y-3">
        <div v-for="s in sizes" :key="s" class="flex items-center gap-3">
          <span class="w-14 text-sm text-muted-foreground">{{ s }}</span>
          <div class="w-64">
            <Select v-model="value" :options="frameworks" :size="s" />
          </div>
        </div>
      </div>
    `,
  }),
}

export const Readonly: Story = {
  parameters: noControls,
  args: { readonly: true, modelValue: 'vue' },
}

export const Disabled: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <Select :options="frameworks" placeholder="Disabled select" disabled />
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { Select },
    setup () {
      return { frameworks }
    },
    template: `
      <div class="max-w-sm">
        <Select :options="frameworks" placeholder="Disabled select" disabled />
      </div>
    `,
  }),
}

export const Loading: Story = {
  parameters: noControls,
  args: {
    loading: true,
    placeholder: 'Loading options',
  },
}

export const NotClearable: Story = {
  parameters: noControls,
  args: {
    clearable: false,
    modelValue: 'vue',
  },
}

export const Invalid: Story = {
  parameters: noControls,
  args: {
    invalid: true,
  },
}

export const Rounded: Story = {
  parameters: noControls,
  args: {
    rounded: true,
  },
}

export const EventHandling: Story = {
  parameters: noControls,
  render: () => ({
    components: { Select, EventLog },
    setup () {
      const value = ref<string>()
      return { value, frameworks }
    },
    template: `
      <EventLog v-slot="{ record }">
        <div class="max-w-sm">
          <Select
            v-model="value"
            :options="frameworks"
            filter
            placeholder="Pick a framework"
            @update:modelValue="(v) => record('update:modelValue', v)"
            @search="(q) => record('search', q)"
            @open="record('open')"
            @close="record('close')"
          />
        </div>
      </EventLog>
    `,
  }),
}

export const MultipleTags: Story = {
  parameters: noControls,
  render: () => ({
    components: { Select },
    setup: () => ({ frameworks, value: ref(frameworks.map(item => item.value)) }),
    template: `
      <div class="w-72 max-w-full resize-x overflow-auto p-1">
        <Select v-model="value" :options="frameworks" multiple tags />
      </div>
    `,
  }),
  play: async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole('combobox')
    const container = canvasElement.querySelector<HTMLElement>('.resize-x')!
    const original = container.style.width
    try {
      container.style.width = '150px'
      await waitFor(() => expect(canvas.getByText(/^[+]\d+$/)).toBeVisible())
      container.style.width = '480px'
      await waitFor(() => expect(canvas.getByText('React')).toBeVisible())
      await userEvent.click(canvas.getByRole('button', { name: /React/ }))
      await expect(canvas.queryByText('React')).toBeNull()
      await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    } finally {
      container.style.width = original
    }
  },
}
