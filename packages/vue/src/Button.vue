<script setup lang="ts">
defineOptions({ name: 'DsButton' });

const props = withDefaults(
  defineProps<{
    /** Énfasis visual. `primary` para la acción principal de la pantalla. */
    emphasis?: 'primary' | 'quiet';
    /** `button` por defecto, para que un botón dentro de un formulario no lo envíe por accidente. */
    type?: 'button' | 'submit';
    /** Operación en curso: conserva texto y anchura, y bloquea nuevas activaciones (también el envío del formulario). */
    busy?: boolean;
    disabled?: boolean;
  }>(),
  { emphasis: 'quiet', type: 'button', busy: false, disabled: false },
);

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
    :disabled="disabled"
    :aria-busy="busy || undefined"
    :aria-disabled="busy || undefined"
    @click="onClick"
  >
    <slot />
  </button>
</template>
