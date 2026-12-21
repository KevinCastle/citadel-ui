<script setup lang="ts">
import { computed, useId, watch } from 'vue';
import * as tooltip from '@zag-js/tooltip';
import { normalizeProps, useMachine } from '@zag-js/vue';
import { keepDialogOnEscape } from '@kevincastle/citadel-core';
import { joinIds } from './utils';

defineOptions({ name: 'DsTooltip' });

const props = withDefaults(
  defineProps<{
    /** Solo texto: sin enlaces ni botones dentro. */
    text: string;
    /** Posición preferida. Si no cabe, se recoloca para seguir legible. */
    placement?: 'auto' | 'above' | 'below';
    /** Retraso al abrir con puntero (ms). Con teclado se abre al recibir el foco. */
    openDelay?: number;
    /** Descripciones previas del disparador que se deben conservar. */
    describedby?: string;
  }>(),
  { placement: 'auto', openDelay: 300 },
);

defineSlots<{
  /** El disparador: aplica `triggerProps` con v-bind a un único elemento enfocable. */
  default(props: { triggerProps: Record<string, unknown> }): unknown;
}>();

const id = useId();
const service = useMachine(
  tooltip.machine,
  computed(() => ({
    id,
    openDelay: props.openDelay,
    closeDelay: 150,
    interactive: true,
    // fixed: un contenedor con desplazamiento (p. ej. el Modal) no la recorta
    positioning: { strategy: 'fixed' as const, placement: props.placement === 'below' ? ('bottom' as const) : ('top' as const), gutter: 8 },
  })),
);
const api = computed(() => tooltip.connect(service, normalizeProps));

// Dentro de un modal, Escape cierra primero la ayuda
watch(() => api.value.open, (open, _, onCleanup) => {
  if (open) onCleanup(keepDialogOnEscape(document));
});

const triggerProps = computed(() => {
  const p = api.value.getTriggerProps() as Record<string, unknown>;
  return { ...p, 'aria-describedby': joinIds(props.describedby, p['aria-describedby'] as string | undefined) };
});
</script>

<template>
  <slot :trigger-props="triggerProps" />
  <div v-bind="api.getPositionerProps()" class="ds-tooltip-positioner">
    <div v-bind="api.getContentProps()" class="ds-tooltip">{{ text }}</div>
  </div>
</template>
