import type { Meta, StoryObj } from '@storybook/vue3'
import { expect, waitFor } from 'storybook/test'
import Help from './index.vue'

const positions = [ 'top', 'bottom', 'left', 'right' ] as const

const meta = {
  title: 'UI/Help',
  component: Help,
  argTypes: {
    ariaLabel: { control: 'text' },
    text: { control: 'text' },
    position: { control: 'select', options: positions },
    class: { control: 'text' },
  },
  args: {
    text: 'This is a helpful tooltip',
    position: 'top',
    class: '',
  },
  render: args => ({
    components: { Help },
    setup: () => ({ args }),
    template: '<Help v-bind="args" />',
  }),
} satisfies Meta<typeof Help>

export default meta
type Story = StoryObj<typeof meta>

const noControls = { controls: { disable: true }} satisfies Story['parameters']

export const Default: Story = {}

export const Positions: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <div class="flex items-center gap-8 py-10 justify-center">
    <Help text="Top tooltip" position="top" />
    <Help text="Bottom tooltip" position="bottom" />
    <Help text="Left tooltip" position="left" />
    <Help text="Right tooltip" position="right" />
  </div>
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { Help },
    template: `
      <div class="flex items-center gap-8 py-10 justify-center">
        <div class="flex flex-col items-center gap-2">
          <Help text="Top tooltip" position="top" />
          <span class="text-sm text-muted-foreground">Top</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <Help text="Bottom tooltip" position="bottom" />
          <span class="text-sm text-muted-foreground">Bottom</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <Help text="Left tooltip" position="left" />
          <span class="text-sm text-muted-foreground">Left</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <Help text="Right tooltip" position="right" />
          <span class="text-sm text-muted-foreground">Right</span>
        </div>
      </div>
    `,
  }),
}

export const InlineWithLabel: Story = {
  parameters: {
    ...noControls,
    docs: {
      source: {
        code: `
<template>
  <div class="flex items-center gap-1">
    <span class="text-sm font-medium">API Key</span>
    <Help aria-label="About API Key" text="Your unique API key for authentication" />
  </div>
</template>
`.trim(),
      },
    },
  },
  render: () => ({
    components: { Help },
    template: `
      <div class="flex items-center gap-1">
        <span class="text-sm font-medium">API Key</span>
        <Help aria-label="About API Key" text="Your unique API key for authentication" />
      </div>
    `,
  }),
}

export const AccessibleTrigger: Story = {
  args: { ariaLabel: 'About API Key', text: 'Your unique API key for authentication' },
  parameters: noControls,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'About API Key' })
    await expect(trigger).toHaveAttribute('type', 'button')
    await userEvent.click(trigger)
    await waitFor(() => expect(trigger).toHaveAccessibleDescription('Your unique API key for authentication'))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(trigger).not.toHaveAttribute('aria-describedby'))
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(trigger).toHaveAttribute('aria-describedby'))
    await userEvent.click(trigger)
    await waitFor(() => expect(trigger).not.toHaveAttribute('aria-describedby'))
  },
}
