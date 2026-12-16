import type { InputNumberProps, InputNumberVariant } from '../InputNumber/types'

export interface InputPercentProps extends /* @vue-ignore */ Pick<InputNumberProps, 'readonly' | 'invalid' | 'align' | 'size' | 'rounded' | 'class'> {
  variant?: InputNumberVariant
  locale?: string
  name?: string
  disabled?: boolean
  min?: number
  max?: number
  step?: number
}
