import type { SliderRootProps } from 'reka-ui'

export interface SliderProps extends /* @vue-ignore */ Omit<SliderRootProps, 'modelValue' | 'defaultValue'> {
  modelValue?: number | number[]
  disabled?: boolean
  /** Keep the value visible without accepting focus or edits */
  readonly?: boolean
  class?: ClassValue
}
