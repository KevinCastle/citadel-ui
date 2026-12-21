<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, useSlots, watch } from 'vue';
import { getOpener } from '@kevincastle/citadel-core';
import Button from './Button.vue';

defineOptions({ name: 'DsModal' });

export type ModalCloseReason = 'cancel' | 'confirm' | 'escape';

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    /** Acción segura (recibe el foco al abrir por defecto). */
    cancelLabel: string;
    /** Acción de confirmación. Usa un verbo explícito («Descartar»). */
    confirmLabel: string;
    /** `critical` para una confirmación destructiva («Borrar», «Descartar»). Por defecto `primary`. */
    confirmEmphasis?: 'primary' | 'critical';
    /** Qué enfocar al abrir. Por defecto, la acción segura. */
    initialFocus?: 'cancel' | 'confirm' | (() => HTMLElement | null | undefined);
    /** Destino del foco al cerrar si el disparador ya no está o no puede recibirlo (p. ej. quedó deshabilitado). */
    returnFocus?: () => HTMLElement | null | undefined;
  }>(),
  { initialFocus: 'cancel', confirmEmphasis: 'primary' },
);

const emit = defineEmits<{
  /** El consumidor decide: el modal solo informa el motivo. Escape equivale a cancelar. */
  requestClose: [reason: ModalCloseReason];
}>();

const slots = useSlots();
const dialog = ref<HTMLDialogElement>();
const cancelBtn = ref<InstanceType<typeof Button>>();
const confirmBtn = ref<InstanceType<typeof Button>>();
const titleId = `ds-modal-${useId()}`;
const bodyId = `${titleId}-body`;
let opener: HTMLElement | null = null;
let unmounting = false;

function focusIfPossible(target: HTMLElement | null | undefined): boolean {
  if (!target?.isConnected) return false;
  target.focus();
  return document.activeElement === target;
}

const el = (b: InstanceType<typeof Button> | undefined) => b?.$el as HTMLElement | undefined;

function sync() {
  const d = dialog.value;
  if (!d) return;
  if (props.open && !d.open) {
    opener = getOpener();
    d.showModal();
    const target =
      props.initialFocus === 'confirm' ? el(confirmBtn.value)
      : props.initialFocus === 'cancel' ? el(cancelBtn.value)
      : props.initialFocus();
    target?.focus();
  } else if (!props.open && d.open) {
    d.close();
  }
}

function onCancel(event: Event) {
  event.preventDefault();
  emit('requestClose', 'escape');
}

function onClose() {
  // `close` llega en diferido: si ya se reabrió, es de la apertura anterior.
  if (dialog.value?.open) return;
  // Cerrado por el navegador aunque `open` siga en true: informar como Escape.
  if (props.open && !unmounting) emit('requestClose', 'escape');
  // Tras el siguiente render del consumidor: el disparador si puede recibir el foco
  // (sigue montado y no está deshabilitado); si no, returnFocus.
  setTimeout(() => {
    if (!focusIfPossible(opener)) focusIfPossible(props.returnFocus?.());
  }, 0);
}

onMounted(sync);
watch(() => props.open, sync, { flush: 'post' });
onBeforeUnmount(() => {
  unmounting = true;
  if (dialog.value?.open) dialog.value.close();
});
</script>

<template>
  <dialog
    ref="dialog"
    class="ds-modal"
    :aria-labelledby="titleId"
    :aria-describedby="slots.default ? bodyId : undefined"
    @cancel="onCancel"
    @close="onClose"
  >
    <h2 :id="titleId" class="ds-modal__title"><slot name="title">{{ title }}</slot></h2>
    <div v-if="slots.default" :id="bodyId" class="ds-modal__body"><slot /></div>
    <div class="ds-modal__actions">
      <slot name="actions">
        <Button ref="cancelBtn" @click="emit('requestClose', 'cancel')">{{ cancelLabel }}</Button>
        <Button ref="confirmBtn" :emphasis="confirmEmphasis" @click="emit('requestClose', 'confirm')">{{ confirmLabel }}</Button>
      </slot>
    </div>
  </dialog>
</template>
