// Disabled and readonly controls stay in the accessibility tree: each control
// disables its own focusable parts, and form-control.css blocks pointer input.
export function formControlAttrs (disabled?: boolean, readonly?: boolean) {
  return {
    'data-control-state': disabled ? 'disabled' : readonly ? 'readonly' : undefined,
  }
}
