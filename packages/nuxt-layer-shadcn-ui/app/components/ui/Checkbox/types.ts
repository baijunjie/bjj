import type { CheckboxRootProps } from 'reka-ui'

export interface CheckboxProps extends /* @vue-ignore */ CheckboxRootProps {
  /** id of the checkbox element; the label of an enclosing FormItem points at it */
  id?: string
  disabled?: boolean
  /** Keep the value visible without accepting focus or edits */
  readonly?: boolean
  invalid?: boolean
}
