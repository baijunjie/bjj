<script setup lang="ts">
import { Popover, PopoverContent, PopoverTrigger } from '../../shadcn/popover'
import Input from '../Input/index.vue'
import type { TimePickerProps } from './types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<TimePickerProps>(), {
  placeholder: 'HH:mm',
  clearable: true,
})
const emit = defineEmits<{ 'update:modelValue': [value: string | null]}>()
const T = useTranslations('common.formats.duration')
const open = ref(false)
const blocked = computed(() => props.disabled || props.readonly)
const draft = ref(props.modelValue ?? '')
const units = [ 'hours', 'minutes' ] as const
const pad = (n: number) => String(n).padStart(2, '0')
const parts = computed(() => (props.modelValue || '00:00').split(':'))

watch(() => props.modelValue, value => {
  draft.value = value ?? ''
})
watch(blocked, value => {
  if (value) {
    open.value = false
    resetDraft()
  }
})

function handleKeydown (event: KeyboardEvent) {
  if (event.key === 'Escape' || event.key === 'Enter') resetDraft()
}

function resetDraft () {
  draft.value = props.modelValue ?? ''
}

// Keep partial input local. Only complete, valid times reach the model.
function update (value = '') {
  if (blocked.value) return
  draft.value = value
  if (!value) emit('update:modelValue', null)
  else if (/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) emit('update:modelValue', value)
}

function selectPart (index: number, event: Event) {
  const next = [ ...parts.value ]
  next[index] = (event.target as HTMLSelectElement).value
  update(next.join(':'))
}
</script>

<template>
  <Popover v-model:open="open">
    <Input
      v-bind="$attrs"
      :modelValue="draft"
      :placeholder="placeholder"
      :size="size"
      :class="props.class"
      :disabled="disabled"
      :readonly="readonly"
      :invalid="invalid"
      :clearable="clearable"
      :maxlength="5"
      @update:modelValue="update"
      @blur="resetDraft"
      @keydown="handleKeydown"
    >
      <template #suffix>
        <PopoverTrigger
          type="button"
          :disabled="blocked"
          :aria-label="T('hours') + ' : ' + T('minutes')"
          class="
            cursor-pointer
            disabled:cursor-default
          "
        >
          <Icon
            name="clock"
            class="size-(--control-icon)"
          />
        </PopoverTrigger>
      </template>
    </Input>
    <PopoverContent
      align="end"
      class="gap-2 p-2 flex w-auto"
    >
      <label
        v-for="(unit, index) in units"
        :key="unit"
        class="gap-1 text-sm grid text-center"
      >
        {{ T(unit) }}
        <select
          :size="6"
          class="
            w-16 outline-ring
            [&>option]:rounded-sm [&>option]:py-1
            bg-transparent tabular-nums
            [&>option]:text-center
          "
          :value="modelValue ? parts[index] : ''"
          @change="selectPart(index, $event)"
        >
          <option
            v-for="n in (index ? 60 : 24)"
            :key="n"
            :value="pad(n - 1)"
          >
            {{ pad(n - 1) }}
          </option>
        </select>
      </label>
    </PopoverContent>
  </Popover>
</template>
