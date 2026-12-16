import type { InputNumberProps, InputNumberVariant } from '../InputNumber/types'

export interface InputCurrencyProps extends /* @vue-ignore */ Pick<InputNumberProps, 'readonly' | 'disabled' | 'invalid' | 'align' | 'size' | 'rounded' | 'class'> {
  variant?: InputNumberVariant
  locale?: string
  currency?: string
  currencyDisplay?: 'symbol' | 'narrowSymbol' | 'code' | 'name'
}
