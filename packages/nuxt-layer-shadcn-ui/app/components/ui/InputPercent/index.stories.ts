import type { Meta, StoryObj } from '@storybook/vue3'
import { useArgsModel, useLocalArgsModel } from '#storybook/argsModel'
import InputPercent from './index.vue'

const sizes = [ 'xs', 'sm', 'md', 'default', 'lg' ] as const

const meta = {
  title: 'UI/InputPercent',
  component: InputPercent as any,
  argTypes: {
    modelValue: { control: 'number' },
    locale: { control: 'text' },
    size: { control: 'select', options: sizes },
    rounded: { control: 'boolean' },
    variant: { control: 'select', options: [ 'stepper', 'plain' ]},
    readonly: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
  args: {
    modelValue: 0.5,
    locale: undefined,
    size: 'default',
    rounded: false,
    variant: 'stepper',
    readonly: false,
    disabled: false,
    invalid: false,
  },
  render: args => {
    const onUpdate = useArgsModel()
    return {
      components: { InputPercent },
      setup: () => ({
        args,
        value: useLocalArgsModel(() => args.modelValue, onUpdate),
      }),
      template: `
        <div class="max-w-xs space-y-4">
          <InputPercent v-bind="args" v-model="value" />
          <div class="text-sm text-muted-foreground">Value: {{ value }}</div>
        </div>
      `,
    }
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const noControls = { controls: { disable: true }} satisfies Story['parameters']

export const Default: Story = {}

export const Plain: Story = {
  parameters: noControls,
  args: { variant: 'plain' },
}

export const PlainWithLocalizedSign: Story = {
  parameters: noControls,
  args: { variant: 'plain', locale: 'ar-EG' },
}

export const Readonly: Story = {
  parameters: noControls,
  args: { readonly: true },
}

export const Disabled: Story = {
  parameters: noControls,
  args: { disabled: true },
}

export const Sizes: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <InputPercent v-model="value" size="sm" />
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { InputPercent },
    setup: () => ({ sizes, value: ref(0.5) }),
    template: `
      <div class="space-y-3">
        <div v-for="s in sizes" :key="s" class="flex items-center gap-3">
          <span class="w-14 text-sm text-muted-foreground">{{ s }}</span>
          <InputPercent v-model="value" :size="s" class="w-48" />
        </div>
      </div>
    `,
  }),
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
