<script setup lang="ts">
import { provide, useId } from 'vue';
import { radioGroupKey } from './radio';

defineOptions({ name: 'DsRadioGroup' });

const props = withDefaults(
  defineProps<{
    /** Etiqueta común del grupo. */
    legend: string;
    /** Por defecto, un name único por instancia: dos grupos nunca se mezclan. */
    name?: string;
    disabled?: boolean;
  }>(),
  { disabled: false },
);

/** v-model: el valor elegido, o null. */
const model = defineModel<string | null>({ default: null });

const autoName = `ds-radio-${useId()}`;

provide(radioGroupKey, {
  name: () => props.name ?? autoName,
  value: () => model.value,
  select: (value: string) => (model.value = value),
});
</script>

<template>
  <fieldset class="ds-fieldset" :disabled="disabled">
    <legend class="ds-fieldset__legend"><slot name="legend">{{ legend }}</slot></legend>
    <div class="ds-fieldset__options">
      <slot />
    </div>
  </fieldset>
</template>
