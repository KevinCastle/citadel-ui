<script setup lang="ts">
import type { ButtonEmphasis, ButtonSize } from './types';

defineOptions({ name: 'DsButton' });

const props = withDefaults(
  defineProps<{
    /**
     * Énfasis visual. `primary` para la acción principal de la pantalla, `secondary` (por defecto) para el resto,
     * `quiet` para acciones de baja prioridad y `critical` para acciones destructivas (con un verbo explícito).
     */
    emphasis?: ButtonEmphasis;
    /** `md` (44 px, por defecto) o `sm` (32 px). */
    size?: ButtonSize;
    /** Ocupa todo el ancho disponible. */
    block?: boolean;
    /** Lado del icono (slot `icon`). */
    iconPosition?: 'start' | 'end';
    /** `button` por defecto, para que un botón dentro de un formulario no lo envíe por accidente. */
    type?: 'button' | 'submit';
    /** Operación en curso: conserva texto y anchura, y bloquea nuevas activaciones (también el envío del formulario). */
    busy?: boolean;
    disabled?: boolean;
  }>(),
  { emphasis: 'secondary', size: 'md', block: false, iconPosition: 'start', type: 'button', busy: false, disabled: false },
);

defineSlots<{
  default?(): unknown;
  /** Icono decorativo junto al texto. El nombre del botón sigue siendo el texto. */
  icon?(): unknown;
}>();

const emit = defineEmits<{ click: [event: MouseEvent] }>();

function onClick(event: MouseEvent) {
  if (props.busy) {
    // Con aria-disabled el botón sigue siendo enfocable: bloqueamos aquí la activación
    // y el envío implícito del formulario.
    event.preventDefault();
    return;
  }
  emit('click', event);
}
</script>

<template>
  <button
    class="ds-button"
    :type="type"
    :data-emphasis="emphasis"
    :data-size="size === 'md' ? undefined : size"
    :data-block="block ? '' : undefined"
    :disabled="disabled"
    :aria-busy="busy || undefined"
    :aria-disabled="busy || undefined"
    @click="onClick"
  >
    <span v-if="$slots.icon && iconPosition === 'start'" class="ds-button__icon" aria-hidden="true"><slot name="icon" /></span>
    <slot />
    <span v-if="$slots.icon && iconPosition === 'end'" class="ds-button__icon" aria-hidden="true"><slot name="icon" /></span>
  </button>
</template>
