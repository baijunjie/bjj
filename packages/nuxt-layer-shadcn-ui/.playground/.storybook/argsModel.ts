import { useArgs } from 'storybook/preview-api'
import { computed, shallowRef, watch } from 'vue'

export function useArgsModel<T = unknown> (key: string = 'modelValue') {
  const [ , updateArgs ] = useArgs()
  return (value: T) => updateArgs({ [key]: value })
}

// Only the primary story reliably receives updated args in inline Docs.
// Keep each example interactive while still following changes from Controls.
export function useLocalArgsModel<T> (read: () => T, update: (value: T) => void) {
  const value = shallowRef(read())
  watch(read, next => {
    value.value = next
  })
  return computed({
    get: () => value.value,
    set: (next: T) => {
      value.value = next
      update(next)
    },
  })
}
