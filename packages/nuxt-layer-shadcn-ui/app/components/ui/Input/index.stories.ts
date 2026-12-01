import type { Meta, StoryObj } from '@storybook/vue3'
import EventLog from '#storybook/EventLog.vue'
import { useArgsModel } from '#storybook/argsModel'
import Icon from '../Icon/index.vue'
import Input from './index.vue'

const sizes = [ 'xs', 'sm', 'md', 'default', 'lg' ] as const

const meta = {
  title: 'UI/Input',
  component: Input,
  argTypes: {
    modelValue: { control: 'text' },
    id: { control: 'text' },
    autocomplete: { control: 'text' },
    maxlength: { control: 'number' },
    showCount: { control: 'boolean' },
    size: { control: 'select', options: sizes },
    rounded: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
    clearable: { control: 'boolean' },
    invalid: { control: 'boolean' },
    class: { control: 'text' },
  },
  args: {
    modelValue: '',
    id: '',
    autocomplete: 'off',
    maxlength: undefined,
    showCount: false,
    size: 'default',
    rounded: false,
    disabled: false,
    readonly: false,
    clearable: true,
    invalid: false,
    class: 'max-w-sm',
  },
  render: args => {
    const onUpdate = useArgsModel()
    return {
      components: { Input },
      setup: () => ({ args, onUpdate }),
      template: '<Input v-bind="args" placeholder="Type something..." @update:modelValue="onUpdate" />',
    }
  },
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

const noControls = { controls: { disable: true }} satisfies Story['parameters']

export const Default: Story = {}

export const WithPrefix: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <Input v-model="value" placeholder="Search...">
    <template #prefix>
      <Icon name="search" />
    </template>
  </Input>
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { Input, Icon },
    setup () {
      const value = ref('')
      return { value }
    },
    template: `
      <div class="max-w-sm space-y-2">
        <Input v-model="value" placeholder="Search...">
          <template #prefix>
            <Icon name="search" />
          </template>
        </Input>
        <div class="text-sm text-muted-foreground">Value: {{ value }}</div>
      </div>
    `,
  }),
}

export const WithSuffix: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <Input v-model="value" placeholder="Email">
    <template #suffix>
      <Icon name="mail" />
    </template>
  </Input>
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { Input, Icon },
    setup () {
      const value = ref('')
      return { value }
    },
    template: `
      <div class="max-w-sm space-y-2">
        <Input v-model="value" placeholder="Email">
          <template #suffix>
            <Icon name="mail" />
          </template>
        </Input>
        <div class="text-sm text-muted-foreground">Value: {{ value }}</div>
      </div>
    `,
  }),
}

export const Password: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: '<Input v-model="value" type="password" placeholder="Password" />',
      },
    },
  },
  render: () => ({
    components: { Input },
    setup () {
      const value = ref('')
      return { value }
    },
    template: `
      <div class="max-w-sm space-y-2">
        <Input v-model="value" type="password" placeholder="Password" />
        <div class="text-sm text-muted-foreground">Value: {{ value }}</div>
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
  <Input v-model="value" size="sm" placeholder="Search" />
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { Input, Icon },
    setup: () => ({ sizes, value: ref('') }),
    template: `
      <div class="space-y-3">
        <div v-for="s in sizes" :key="s" class="flex items-center gap-3">
          <span class="w-14 text-sm text-muted-foreground">{{ s }}</span>
          <Input v-model="value" :size="s" placeholder="Search" class="w-64">
            <template #prefix><Icon name="search" /></template>
          </Input>
        </div>
      </div>
    `,
  }),
}

export const Disabled: Story = {
  parameters: noControls,
  args: {
    disabled: true,
    modelValue: 'Disabled input',
  },
}

export const Readonly: Story = {
  parameters: noControls,
  args: {
    readonly: true,
    modelValue: 'Read-only value',
  },
}

export const NotClearable: Story = {
  parameters: noControls,
  args: {
    clearable: false,
    modelValue: 'Value without a clear button',
  },
}

export const Invalid: Story = {
  parameters: noControls,
  args: {
    invalid: true,
    modelValue: 'Invalid value',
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
    components: { Input, EventLog },
    setup: () => ({ value: ref('') }),
    template: `
      <EventLog v-slot="{ record }">
        <Input
          v-model="value"
          class="max-w-sm"
          placeholder="Type and blur to see events"
          @update:modelValue="(v) => record('update:modelValue', v)"
          @change="(v) => record('change', v)"
        />
      </EventLog>
    `,
  }),
}
