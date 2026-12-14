<script setup lang="ts">
import { ref } from 'vue';
import FieldShell from './FieldShell.vue';
import { useField } from './useField';
import type { SelectOption } from './types';

defineOptions({ name: 'DsInputSelect', inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    label: string;
    options: SelectOption[];
    id?: string;
    hint?: string;
    error?: string;
    /** Texto de la opción inicial, que representa null y no satisface required. */
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
  }>(),
  { placeholder: 'Selecciona una opción', required: false, disabled: false },
);

/** v-model: la clave elegida, o null si no hay selección. */
const model = defineModel<string | null>({ default: null });

const { controlId, hintId, errorId, rootAttrs, controlAttrs } = useField('select', props);

const el = ref<HTMLSelectElement>();
defineExpose({ focus: () => el.value?.focus(), select: el });

function onChange(event: Event) {
  const value = (event.target as HTMLSelectElement).value;
  model.value = value === '' ? null : value;
}
</script>

<template>
  <FieldShell
    v-bind="rootAttrs"
    :label="label"
    :control-id="controlId"
    :hint="hint"
    :error="error"
    :hint-id="hintId"
    :error-id="errorId"
    :required="required"
  >
    <template v-if="$slots.label" #label><slot name="label" /></template>
    <template v-if="$slots.hint" #hint><slot name="hint" /></template>
    <template v-if="$slots.error" #error><slot name="error" /></template>
    <template v-if="$slots['label-action']" #label-action><slot name="label-action" /></template>
    <select
      v-bind="controlAttrs"
      ref="el"
      class="ds-input ds-select"
      :value="model ?? ''"
      :required="required"
      :disabled="disabled"
      @change="onChange"
    >
      <option value="">{{ placeholder }}</option>
      <option v-for="option in options" :key="option.value" :value="option.value" :disabled="option.disabled">
        {{ option.label }}
      </option>
    </select>
  </FieldShell>
</template>
