<script setup lang="ts">
import { computed, inject } from 'vue';
import { radioGroupKey } from './radio';
import { useSplitAttrs } from './useField';

defineOptions({ name: 'DsRadioButton', inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    value: string;
    label: string;
    disabled?: boolean;
  }>(),
  { disabled: false },
);

// Dentro de RadioGroup toma name y estado del grupo; fuera, se comporta como radio nativo
// (pasa name, checked y @change como atributos).
const group = inject(radioGroupKey, null);
const { rootAttrs, controlAttrs } = useSplitAttrs();

const groupBindings = computed(() =>
  group ? { name: group.name(), checked: group.value() === props.value } : {},
);

function onChange(event: Event) {
  if (group && (event.target as HTMLInputElement).checked) group.select(props.value);
}
</script>

<template>
  <label class="ds-choice" v-bind="rootAttrs">
    <input
      v-bind="{ ...controlAttrs, ...groupBindings }"
      type="radio"
      class="ds-radio"
      :value="value"
      :disabled="disabled"
      @change="onChange"
    />
    <span class="ds-choice__label"><slot>{{ label }}</slot></span>
  </label>
</template>
