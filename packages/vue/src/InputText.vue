<script setup lang="ts">
import { ref } from 'vue';
import FieldShell from './FieldShell.vue';
import { useField } from './useField';

defineOptions({ name: 'DsInputText', inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    /** Etiqueta persistente encima del campo. Obligatoria. */
    label: string;
    id?: string;
    hint?: string;
    /** Si hay error visible, se marca aria-invalid y se vincula con aria-describedby. */
    error?: string;
    type?: 'text' | 'email' | 'search' | 'tel' | 'url' | 'password';
    required?: boolean;
    disabled?: boolean;
    readonly?: boolean;
  }>(),
  { type: 'text', required: false, disabled: false, readonly: false },
);

/** v-model: recibe el texto tal como lo escribió la persona, sin transformar. */
const model = defineModel<string>({ default: '' });

const { controlId, hintId, errorId, rootAttrs, controlAttrs } = useField('input', props);

const inputEl = ref<HTMLInputElement>();
defineExpose({
  /** Enfoca el campo, p. ej. tras un envío inválido. */
  focus: () => inputEl.value?.focus(),
  input: inputEl,
});

function onInput(event: Event) {
  model.value = (event.target as HTMLInputElement).value;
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
    <input
      v-bind="controlAttrs"
      ref="inputEl"
      class="ds-input"
      :type="type"
      :value="model"
      :required="required"
      :disabled="disabled"
      :readonly="readonly"
      @input="onInput"
    />
  </FieldShell>
</template>
