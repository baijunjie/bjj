import type { ControlSize } from '../../../types/control'

export interface TimePickerProps {
  /** 24-hour HH:mm, or null when empty. */
  modelValue?: string | null
  placeholder?: string
  size?: ControlSize
  disabled?: boolean
  readonly?: boolean
  clearable?: boolean
  invalid?: boolean
  class?: ClassValue
}
