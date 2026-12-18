export interface TooltipProps {
  text?: string
  position?: 'top' | 'bottom' | 'left' | 'right'
  disabled?: boolean
  /** Set to false when the trigger handles touch through native clicks. */
  openOnTouch?: boolean
  disableClosingTrigger?: boolean
  class?: ClassValue
}
