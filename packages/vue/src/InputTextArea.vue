<script setup lang="ts">
import { ref } from 'vue';
import FieldShell from './FieldShell.vue';
import { useField } from './useField';

defineOptions({ name: 'DsInputTextArea', inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    label: string;
    id?: string;
    hint?: string;
    error?: string;
    /** Líneas visibles (mínimo 3 por diseño). */
    rows?: number;
    required?: boolean;
    disabled?: boolean;
    readonly?: boolean;
  }>(),
  { rows: 3, required: false, disabled: false, readonly: false },
);

/** v-model: texto con sus saltos de línea, sin transformar. */
const model = defineModel<string>({ default: '' });

const { controlId, hintId, errorId, rootAttrs, controlAttrs } = useField('textarea', props);

const el = ref<HTMLTextAreaElement>();
defineExpose({ focus: () => el.value?.focus(), textarea: el });

function onInput(event: Event) {
  model.value = (event.target as HTMLTextAreaElement).value;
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
    <textarea
      v-bind="controlAttrs"
      ref="el"
      class="ds-input ds-textarea"
      :rows="Math.max(1, rows)"
      :value="model"
      :required="required"
      :disabled="disabled"
      :readonly="readonly"
      @input="onInput"
    />
  </FieldShell>
</template>
