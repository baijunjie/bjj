import type { ControlSize } from '../../../types/control'

export interface SelectOption<V extends string | number = string, M = unknown> {
  label: string
  value: V
  disabled?: boolean
  group?: string
  meta?: M
}

/** Filter function signature matching Command's filterFunction */
export type SelectFilterFunction = (items: string[], keyword: string) => string[]

export type SelectBaseProps<V extends string | number = string, M = unknown> = {
  /** Display removable tags and collapse overflow into +N. */
  tags?: boolean
  options?: SelectOption<V, M>[]
  placeholder?: string
  /** Size tier. Unset follows the nearest ancestor's `data-control-size`, else `default`. */
  size?: ControlSize
  /** Fully rounded (pill) corners, as on Button */
  rounded?: boolean
  /** Keep the value visible without accepting focus or edits */
  readonly?: boolean
  disabled?: boolean
  invalid?: boolean
  /** Show a spinner in place of the chevron */
  loading?: boolean
  /** Show a clear button when a value is selected. Defaults to `appConfig.shadcnUi.clearable` (true). */
  clearable?: boolean
  /** true: enable client-side label filter; function: custom filter (disables internal filter) */
  filter?: boolean | SelectFilterFunction
  /** Search input placeholder */
  searchPlaceholder?: string
  /** Empty state text */
  emptyText?: string
}

export type SelectSingleProps<V extends string | number = string, M = unknown> = SelectBaseProps<V, M> & {
  multiple?: false
  modelValue?: V
}

export type SelectMultipleProps<V extends string | number = string, M = unknown> = SelectBaseProps<V, M> & {
  multiple?: true
  modelValue?: V[]
}

export type SelectProps<V extends string | number = string, M = unknown> = SelectSingleProps<V, M> | SelectMultipleProps<V, M>
