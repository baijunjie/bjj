import type { Meta, StoryObj } from '@storybook/vue3'
import { useArgsModel, useLocalArgsModel } from '#storybook/argsModel'
import InputCurrency from './index.vue'

const sizes = [ 'xs', 'sm', 'md', 'default', 'lg' ] as const

const currencyDisplays = [ 'symbol', 'narrowSymbol', 'code', 'name' ] as const

const meta = {
  title: 'UI/InputCurrency',
  component: InputCurrency as any,
  argTypes: {
    modelValue: { control: 'number' },
    currency: { control: 'text' },
    currencyDisplay: { control: 'select', options: currencyDisplays },
    locale: { control: 'text' },
    size: { control: 'select', options: sizes },
    rounded: { control: 'boolean' },
    variant: { control: 'select', options: [ 'stepper', 'plain' ]},
    readonly: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
  args: {
    modelValue: 1000,
    currency: 'JPY',
    currencyDisplay: 'symbol',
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
      components: { InputCurrency },
      setup: () => ({
        args,
        value: useLocalArgsModel(() => args.modelValue, onUpdate),
      }),
      template: `
        <div class="max-w-xs">
          <InputCurrency v-bind="args" v-model="value" />
          <div class="mt-2 text-sm text-muted-foreground">Value: {{ value }}</div>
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

export const PlainWithTrailingCurrency: Story = {
  parameters: noControls,
  args: { variant: 'plain', locale: 'de-DE', currency: 'EUR', modelValue: 1234.56 },
}

export const Readonly: Story = {
  parameters: noControls,
  args: { readonly: true },
}

export const Disabled: Story = {
  parameters: noControls,
  args: { disabled: true },
}

export const UsdSymbol: Story = {
  parameters: noControls,
  args: {
    currency: 'USD',
    currencyDisplay: 'symbol',
  },
}

export const EurCodeDisplay: Story = {
  parameters: noControls,
  args: {
    currency: 'EUR',
    currencyDisplay: 'code',
  },
}

export const CadSymbol: Story = {
  parameters: noControls,
  args: {
    currency: 'CAD',
    currencyDisplay: 'symbol',
  },
}

export const CadNarrowSymbol: Story = {
  parameters: noControls,
  args: {
    currency: 'CAD',
    currencyDisplay: 'narrowSymbol',
  },
}

export const JpyNameDisplay: Story = {
  parameters: noControls,
  args: {
    currency: 'JPY',
    currencyDisplay: 'name',
  },
}

export const Sizes: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <InputCurrency v-model="value" currency="JPY" size="sm" />
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { InputCurrency },
    setup: () => ({ sizes, value: ref(1000) }),
    template: `
      <div class="space-y-3">
        <div v-for="s in sizes" :key="s" class="flex items-center gap-3">
          <span class="w-14 text-sm text-muted-foreground">{{ s }}</span>
          <InputCurrency v-model="value" currency="JPY" :size="s" class="w-48" />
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
