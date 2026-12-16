export interface RadioCardGroupOption {
  value: string
  title: string
  description?: string
  disabled?: boolean
}

export interface RadioCardGroupProps {
  modelValue?: string
  options: RadioCardGroupOption[]
  /** Keep the value visible without accepting focus or edits */
  readonly?: boolean
  disabled?: boolean
  invalid?: boolean
  class?: ClassValue
}
