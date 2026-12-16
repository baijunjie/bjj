import type { SwitchRootProps } from 'reka-ui'

export interface SwitchProps extends /* @vue-ignore */ SwitchRootProps {
  /** id of the switch element; the label of an enclosing FormItem points at it */
  id?: string
  disabled?: boolean
  /** Keep the value visible without accepting focus or edits */
  readonly?: boolean
}
