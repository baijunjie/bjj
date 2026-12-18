export interface HelpProps {
  /** Accessible button name, e.g. "API キーの説明" */
  ariaLabel?: string
  /** Tooltip content text */
  text?: string
  /** Tooltip position */
  position?: 'top' | 'bottom' | 'left' | 'right'
  /** Custom class */
  class?: ClassValue
}
