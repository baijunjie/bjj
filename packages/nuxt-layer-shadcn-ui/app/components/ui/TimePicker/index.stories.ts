import type { Meta, StoryObj } from '@storybook/vue3'
import { expect, userEvent } from 'storybook/test'
import { useArgsModel } from '#storybook/argsModel'
import TimePicker from './index.vue'

const meta = {
  title: 'UI/TimePicker',
  component: TimePicker,
  args: { modelValue: '09:30', clearable: true },
  render: args => {
    const update = useArgsModel()
    return {
      components: { TimePicker },
      setup: () => ({ args, update }),
      template: '<TimePicker v-bind="args" @update:modelValue="update" />',
    }
  },
} satisfies Meta<typeof TimePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Empty: Story = { args: { modelValue: null }}
export const Readonly: Story = { args: { readonly: true }}
export const Disabled: Story = { args: { disabled: true }}
export const Keyboard: Story = {
  render: () => ({
    components: { TimePicker },
    setup: () => ({ time: ref<string | null>(null) }),
    template: '<TimePicker v-model="time" /><output>{{ time ?? "empty" }}</output>',
  }),
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox')
    await userEvent.type(input, '23:59')
    await expect(canvas.getByRole('status')).toHaveTextContent('23:59')
    await userEvent.clear(input)
    await userEvent.type(input, '24:00')
    await userEvent.tab()
    await expect(input).toHaveValue('')
    await expect(canvas.getByRole('status')).toHaveTextContent('empty')
  },
}
