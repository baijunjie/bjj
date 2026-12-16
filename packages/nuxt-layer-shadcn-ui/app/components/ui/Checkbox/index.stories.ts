import type { Meta, StoryObj } from '@storybook/vue3'
import { useArgsModel } from '#storybook/argsModel'
import Checkbox from './index.vue'

const meta = {
  title: 'UI/Checkbox',
  component: Checkbox,
  argTypes: {
    modelValue: { control: 'select', options: [ true, false, 'indeterminate' ]},
    id: { control: 'text' },
    defaultValue: { control: 'select', options: [ true, false, 'indeterminate' ]},
    readonly: { control: 'boolean' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    invalid: { control: 'boolean' },
    name: { control: 'text' },
    value: { control: 'text' },
  },
  args: {
    modelValue: false,
    id: '',
    defaultValue: false,
    readonly: false,
    disabled: false,
    required: false,
    invalid: false,
    name: '',
    value: '',
  },
  render: args => {
    const onUpdate = useArgsModel()
    return {
      components: { Checkbox },
      setup: () => ({ args, onUpdate }),
      template: `
        <label class="flex items-center gap-2 cursor-pointer">
          <Checkbox v-bind="args" @update:modelValue="onUpdate" />
          <span class="text-sm">Accept terms and conditions</span>
        </label>
      `,
    }
  },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

const noControls = { controls: { disable: true }} satisfies Story['parameters']

export const Default: Story = {}

export const Checked: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <label class="flex items-center gap-2 cursor-pointer">
    <Checkbox v-model="checked" />
    <span class="text-sm">Enable notifications</span>
  </label>
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { Checkbox },
    setup () {
      const checked = ref(true)
      return { checked }
    },
    template: `
      <div>
        <label class="flex items-center gap-2 cursor-pointer">
          <Checkbox v-model="checked" />
          <span class="text-sm">Enable notifications</span>
        </label>
        <div class="mt-2 text-sm text-muted-foreground">Value: {{ checked }}</div>
      </div>
    `,
  }),
}

export const Indeterminate: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <label class="flex items-center gap-2 cursor-pointer">
    <Checkbox model-value="indeterminate" />
    <span class="text-sm">Select all items</span>
  </label>
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { Checkbox },
    template: `
      <label class="flex items-center gap-2 cursor-pointer">
        <Checkbox model-value="indeterminate" />
        <span class="text-sm">Select all items</span>
      </label>
    `,
  }),
}

export const Invalid: Story = {
  parameters: noControls,
  args: {
    invalid: true,
  },
}

export const Readonly: Story = {
  parameters: noControls,
  args: { readonly: true, modelValue: true },
}

export const Disabled: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <label class="flex items-center gap-2 cursor-not-allowed opacity-50">
    <Checkbox :model-value="false" disabled />
    <span class="text-sm">Unchecked disabled</span>
  </label>
  <label class="flex items-center gap-2 cursor-not-allowed opacity-50">
    <Checkbox :model-value="true" disabled />
    <span class="text-sm">Checked disabled</span>
  </label>
  <label class="flex items-center gap-2 cursor-not-allowed opacity-50">
    <Checkbox model-value="indeterminate" disabled />
    <span class="text-sm">Indeterminate disabled</span>
  </label>
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { Checkbox },
    template: `
      <div class="flex flex-col gap-3">
        <label class="flex items-center gap-2 cursor-not-allowed opacity-50">
          <Checkbox :model-value="false" disabled />
          <span class="text-sm">Unchecked disabled</span>
        </label>
        <label class="flex items-center gap-2 cursor-not-allowed opacity-50">
          <Checkbox :model-value="true" disabled />
          <span class="text-sm">Checked disabled</span>
        </label>
        <label class="flex items-center gap-2 cursor-not-allowed opacity-50">
          <Checkbox model-value="indeterminate" disabled />
          <span class="text-sm">Indeterminate disabled</span>
        </label>
      </div>
    `,
  }),
}
