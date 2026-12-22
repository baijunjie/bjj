import type { ControlSize } from '../../../types/control'

export interface DatePickerTimeConfig {
  enableSeconds?: boolean
  enableMinutes?: boolean
  is24?: boolean
  noHoursOverlay?: boolean
  noMinutesOverlay?: boolean
  noSecondsOverlay?: boolean
  hoursIncrement?: number | string
  minutesIncrement?: number | string
  secondsIncrement?: number | string
  hoursGridIncrement?: number | string
  minutesGridIncrement?: number | string
  secondsGridIncrement?: number | string
  timePickerInline?: boolean
  startTime?: { hours: number, minutes: number, seconds?: number }
}

export type DatePickerType = 'date' | 'month' | 'year'

export interface DatePickerProps {
  modelValue?: Date | string | number | null
  /** Picker type: date (default), month, or year */
  type?: DatePickerType
  /** Enable time selection, or pass DatePickerTimeConfig for fine-grained control */
  showTime?: boolean | DatePickerTimeConfig
  /** Disable the date picker */
  disabled?: boolean
  /** Readonly mode */
  readonly?: boolean
  /** Show a clear button when the field has a value. Defaults to `true`. */
  clearable?: boolean
  /** Mark the field as invalid (renders the inner Input with destructive styling) */
  invalid?: boolean
  /** Placeholder text */
  placeholder?: string
  /** Size tier. Unset follows the nearest ancestor's `data-control-size`, else `default`. */
  size?: ControlSize
  /** Fully rounded (pill) corners, as on Button */
  rounded?: boolean
  /** Minimum selectable date */
  minDate?: Date | string
  /** Maximum selectable date */
  maxDate?: Date | string
  /**
   * v-model output format. Accepts any VueDatePicker `model-type` value:
   * `'iso'`, `'timestamp'`, or a date-fns pattern (e.g. `'yyyy-MM-dd'`).
   * Omit to bind a `Date` object.
   */
  valueFormat?: string
  /**
   * Input display and typing format, as a date-fns pattern (e.g. `'yyyy/MM/dd'`).
   * Does not affect the v-model value. Defaults to the localized format.
   */
  displayFormat?: string
  /** Auto apply selection without confirm button */
  autoApply?: boolean
  class?: ClassValue
}
