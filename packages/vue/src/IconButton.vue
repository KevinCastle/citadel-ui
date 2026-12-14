<script setup lang="ts">
import type { ButtonEmphasis, ButtonSize } from './types';

defineOptions({ name: 'DsIconButton' });

/** Botón solo icono, cuadrado y con el mismo alto que Button de su tamaño (44 o 32 px). */
const props = withDefaults(
  defineProps<{
    /** Nombre accesible obligatorio: el botón no tiene texto visible. Acompáñalo de un Tooltip con el mismo texto. */
    label: string;
    /** `quiet` por defecto. */
    emphasis?: ButtonEmphasis;
    /** `md` (44 px, por defecto) o `sm` (32 px). */
    size?: ButtonSize;
    type?: 'button' | 'submit';
    busy?: boolean;
    disabled?: boolean;
  }>(),
  { emphasis: 'quiet', size: 'md', type: 'button', busy: false, disabled: false },
);

defineSlots<{
  /** El icono (decorativo). */
  default(): unknown;
}>();

const emit = defineEmits<{ click: [event: MouseEvent] }>();

function onClick(event: MouseEvent) {
  if (props.busy) {
    event.preventDefault();
    return;
  }
  emit('click', event);
}
</script>

<template>
  <button
    class="ds-button ds-icon-button"
    :type="type"
    :aria-label="label"
    :data-emphasis="emphasis"
    :data-size="size === 'md' ? undefined : size"
    :disabled="disabled"
    :aria-busy="busy || undefined"
    :aria-disabled="busy || undefined"
    @click="onClick"
  >
    <span class="ds-button__icon" aria-hidden="true"><slot /></span>
  </button>
</template>
