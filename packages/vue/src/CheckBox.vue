<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useSplitAttrs } from './useField';

defineOptions({ name: 'DsCheckBox', inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    label: string;
    /** Estado mixto: resume varias elecciones. Lo recalcula el consumidor. */
    mixed?: boolean;
    disabled?: boolean;
  }>(),
  { mixed: false, disabled: false },
);

/** v-model: desde el estado mixto, la primera activación solicita true. */
const model = defineModel<boolean>({ default: false });

const { rootAttrs, controlAttrs } = useSplitAttrs();
const el = ref<HTMLInputElement>();

// `indeterminate` solo existe como propiedad del DOM.
onMounted(() => el.value && (el.value.indeterminate = props.mixed));
watch(() => props.mixed, (mixed) => el.value && (el.value.indeterminate = mixed));

function onChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const next = props.mixed ? true : input.checked;
  if (props.mixed) input.checked = true;
  // el navegador quita indeterminate al pulsar; lo decide el consumidor
  input.indeterminate = props.mixed;
  model.value = next;
}

defineExpose({ focus: () => el.value?.focus(), input: el });
</script>

<template>
  <label class="ds-choice" v-bind="rootAttrs">
    <input
      v-bind="controlAttrs"
      ref="el"
      type="checkbox"
      class="ds-checkbox"
      :checked="model"
      :disabled="disabled"
      :aria-checked="mixed ? 'mixed' : undefined"
      @change="onChange"
    />
    <span class="ds-choice__label"><slot>{{ label }}</slot></span>
  </label>
</template>
