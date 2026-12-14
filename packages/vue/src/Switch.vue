<script setup lang="ts">
import { ref } from 'vue';
import { useSplitAttrs } from './useField';

defineOptions({ name: 'DsSwitch', inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    /** Etiqueta estable: no cambia con el estado. */
    label: string;
    /** Valor confirmado. El switch no cambia solo: el consumidor confirma o restaura. */
    on: boolean;
    /** Actualización en curso: conserva el foco y bloquea solicitudes repetidas. */
    pending?: boolean;
    disabled?: boolean;
  }>(),
  { pending: false, disabled: false },
);

const emit = defineEmits<{
  /** Solicita el nuevo valor. El consumidor actualiza `on` (o lo restaura si falla). */
  requestChange: [next: boolean];
}>();

const { rootAttrs, controlAttrs } = useSplitAttrs();
const el = ref<HTMLInputElement>();

function onChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const next = input.checked;
  // Volvemos al valor confirmado; si el consumidor acepta, Vue aplicará el nuevo `on`.
  input.checked = props.on;
  if (props.pending) return;
  emit('requestChange', next);
}

defineExpose({ focus: () => el.value?.focus(), input: el });
</script>

<template>
  <label class="ds-switch" v-bind="rootAttrs">
    <span class="ds-switch__label"><slot>{{ label }}</slot></span>
    <input
      v-bind="controlAttrs"
      ref="el"
      type="checkbox"
      role="switch"
      class="ds-switch__control"
      :checked="on"
      :disabled="disabled"
      :aria-busy="pending || undefined"
      @change="onChange"
    />
  </label>
</template>
