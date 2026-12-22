import type { Meta, StoryObj } from '@storybook/vue3'
import { useArgsModel } from '#storybook/argsModel'
import type { DatePickerType } from './types'
import Button from '../Button/index.vue'
import Modal from '../Modal/index.vue'
import DatePicker from './index.vue'

const sizes = [ 'xs', 'sm', 'md', 'default', 'lg' ] as const

const types: DatePickerType[] = [ 'date', 'month', 'year' ]

const meta = {
  title: 'UI/DatePicker',
  component: DatePicker,
  argTypes: {
    modelValue: { control: 'date' },
    type: { control: 'select', options: types },
    showTime: { control: 'boolean' },
    size: { control: 'select', options: sizes },
    rounded: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
    clearable: { control: 'boolean' },
    invalid: { control: 'boolean' },
    placeholder: { control: 'text' },
    minDate: { control: 'date' },
    maxDate: { control: 'date' },
    valueFormat: { control: 'text' },
    displayFormat: { control: 'text' },
    autoApply: { control: 'boolean' },
    class: { control: 'text' },
  },
  args: {
    modelValue: null,
    type: 'date',
    showTime: false,
    size: 'default',
    rounded: false,
    disabled: false,
    readonly: false,
    clearable: true,
    invalid: false,
    placeholder: '',
    minDate: undefined,
    maxDate: undefined,
    valueFormat: undefined,
    displayFormat: undefined,
    autoApply: true,
    class: '',
  },
  render: args => {
    const onUpdate = useArgsModel()
    return {
      components: { DatePicker },
      setup: () => ({ args, onUpdate }),
      template: `
        <div class="max-w-xs">
          <DatePicker v-bind="args" @update:modelValue="onUpdate" />
          <div class="mt-2 text-sm text-muted-foreground">Value: {{ args.modelValue }}</div>
        </div>
      `,
    }
  },
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj<typeof meta>

const noControls = { controls: { disable: true }} satisfies Story['parameters']

export const Default: Story = {}

export const MonthPicker: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: '<DatePicker v-model="month" type="month" placeholder="Pick a month" />',
      },
    },
  },
  render: () => ({
    components: { DatePicker },
    setup () {
      const month = ref<Date | null>(null)
      return { month }
    },
    template: `
      <div class="max-w-xs">
        <DatePicker v-model="month" type="month" placeholder="Pick a month" />
        <div class="mt-2 text-sm text-muted-foreground">Value: {{ month }}</div>
      </div>
    `,
  }),
}

export const YearPicker: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: '<DatePicker v-model="year" type="year" placeholder="Pick a year" />',
      },
    },
  },
  render: () => ({
    components: { DatePicker },
    setup () {
      const year = ref<Date | null>(null)
      return { year }
    },
    template: `
      <div class="max-w-xs">
        <DatePicker v-model="year" type="year" placeholder="Pick a year" />
        <div class="mt-2 text-sm text-muted-foreground">Value: {{ year }}</div>
      </div>
    `,
  }),
}

export const WithTime: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: '<DatePicker v-model="date" showTime />',
      },
    },
  },
  render: () => ({
    components: { DatePicker },
    setup () {
      const date = ref<Date | null>(null)
      return { date }
    },
    template: `
      <div class="max-w-xs">
        <DatePicker v-model="date" showTime />
        <div class="mt-2 text-sm text-muted-foreground">Value: {{ date }}</div>
      </div>
    `,
  }),
}

export const Preselected: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: '<DatePicker v-model="preselected" />',
      },
    },
  },
  render: () => ({
    components: { DatePicker },
    setup () {
      const preselected = ref<Date>(new Date(2025, 5, 15))
      return { preselected }
    },
    template: `
      <div class="max-w-xs">
        <DatePicker v-model="preselected" />
        <div class="mt-2 text-sm text-muted-foreground">Value: {{ preselected }}</div>
      </div>
    `,
  }),
}

export const ValueFormat: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: '<DatePicker v-model="formatted" valueFormat="yyyy-MM-dd" placeholder="Pick a date" />',
      },
    },
  },
  render: () => ({
    components: { DatePicker },
    setup () {
      const formatted = ref<string | null>(null)
      return { formatted }
    },
    template: `
      <div class="max-w-xs">
        <DatePicker v-model="formatted" valueFormat="yyyy-MM-dd" placeholder="Pick a date" />
        <div class="mt-2 text-sm text-muted-foreground">Value: {{ formatted }}</div>
      </div>
    `,
  }),
}

export const DisplayFormat: Story = {
  parameters: noControls,
  args: {
    displayFormat: 'yyyy/MM/dd',
    modelValue: new Date(2026, 9, 28),
  },
}

export const Sizes: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <DatePicker v-model="value" size="sm" />
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { DatePicker },
    setup: () => ({ sizes, value: ref(new Date(2026, 10, 20)) }),
    template: `
      <div class="space-y-3">
        <div v-for="s in sizes" :key="s" class="flex items-center gap-3">
          <span class="w-14 text-sm text-muted-foreground">{{ s }}</span>
          <div class="w-64">
            <DatePicker v-model="value" :size="s" />
          </div>
        </div>
      </div>
    `,
  }),
}

export const Disabled: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: '<DatePicker v-model="date" disabled />',
      },
    },
  },
  render: () => ({
    components: { DatePicker },
    setup () {
      const date = ref<Date>(new Date(2025, 5, 15))
      return { date }
    },
    template: `
      <div class="max-w-xs">
        <DatePicker v-model="date" disabled />
      </div>
    `,
  }),
}

export const Readonly: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: '<DatePicker v-model="date" readonly />',
      },
    },
  },
  render: () => ({
    components: { DatePicker },
    setup () {
      const date = ref<Date>(new Date(2025, 5, 15))
      return { date }
    },
    template: `
      <div class="max-w-xs">
        <DatePicker v-model="date" readonly />
      </div>
    `,
  }),
}

export const NotClearable: Story = {
  parameters: noControls,
  args: {
    clearable: false,
    modelValue: new Date(2025, 5, 15),
  },
}

export const Invalid: Story = {
  parameters: noControls,
  args: {
    invalid: true,
  },
}

export const InModal: Story = {
  parameters: {
    ...noControls,
    docs: {
      description: {
        story: 'The calendar menu is teleported to `<body>` and overrides `pointer-events: auto` to bypass the body pointer-events lock applied by reka-ui modal layers, so it stays interactive inside Modal / Dialog / Sheet / Drawer.',
      },
      source: {
        code: `
<template>
  <Modal v-model:visible="visible" title="Pick a date">
    <DatePicker v-model="date" />
  </Modal>
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { DatePicker, Modal, Button },
    setup () {
      const visible = ref(false)
      const date = ref<Date | string | null>(null)
      return { visible, date }
    },
    template: `
      <div>
        <Button @click="visible = true">Open Modal</Button>
        <Modal v-model:visible="visible" title="Pick a date" :hideFooter="true">
          <DatePicker v-model="date" />
          <div class="mt-4 text-sm text-muted-foreground">Value: {{ date }}</div>
        </Modal>
      </div>
    `,
  }),
}

export const Rounded: Story = {
  parameters: noControls,
  args: {
    rounded: true,
  },
}
