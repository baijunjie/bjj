import type { ControlSize } from '../../../types/control'

export type InputNumberVariant = 'stepper' | 'plain'
export type InputNumberAlign = 'left' | 'center' | 'right'

export interface InputNumberProps {
  /** id of the input element; the label of an enclosing FormItem points at it */
  id?: string
  modelValue?: number
  min?: number
  max?: number
  /** Buttons change by 1 by default. An explicit step also snaps typed values to that interval. */
  step?: number
  readonly?: boolean
  disabled?: boolean
  /** Plain fields omit the stepper buttons and default to left alignment. */
  variant?: InputNumberVariant
  /** Show the decrement and increment buttons in the stepper variant. */
  showButtons?: boolean
  placeholder?: string
  /** Overrides the variant’s default alignment */
  align?: InputNumberAlign
  /** Size tier. Unset follows the nearest ancestor's `data-control-size`, else `default`. */
  size?: ControlSize
  /** Fully rounded (pill) corners, as on Button */
  rounded?: boolean
  invalid?: boolean
  class?: ClassValue
}
