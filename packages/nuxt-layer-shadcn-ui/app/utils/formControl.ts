// Inert also covers slotted actions, custom triggers and keyboard focus.
export function formControlAttrs (disabled?: boolean, readonly?: boolean) {
  return {
    'inert': disabled || undefined,
    'data-control-state': disabled ? 'disabled' : readonly ? 'readonly' : undefined,
  }
}
