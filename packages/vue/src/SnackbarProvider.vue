<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, provide, ref, shallowRef } from 'vue';
import { createSnackbarQueue, followTopModal } from '@kevincastle/citadel-core';
import { snackbarKey } from './snackbar';

defineOptions({ name: 'DsSnackbarProvider' });

const props = withDefaults(
  defineProps<{
    durationMs?: number;
    dismissible?: boolean;
    /** Nombre accesible del botón de cierre. */
    closeLabel?: string;
  }>(),
  { closeLabel: 'Cerrar aviso', dismissible: true },
);

const queue = createSnackbarQueue({ durationMs: props.durationMs, dismissible: props.dismissible });
const state = shallowRef(queue.getState());
const off = queue.subscribe((next) => (state.value = next));
onBeforeUnmount(() => {
  off();
  queue.destroy();
});

provide(snackbarKey, { notify: queue.notify, dismiss: queue.dismiss });

// Con un modal abierto, el aviso se traslada dentro de él: fuera quedaría tapado e inerte.
const home = ref<HTMLElement>();
const snackbar = ref<HTMLElement>();
let stopFollowing: (() => void) | undefined;
// La región se monta vacía; el mensaje entra después, para que se anuncie aunque se avise al montar.
const ready = ref(false);
onMounted(() => {
  void nextTick(() => (ready.value = true));
  if (snackbar.value && home.value) stopFollowing = followTopModal(snackbar.value, home.value);
});
onBeforeUnmount(() => stopFollowing?.());

let hovered = false;
let focused = false;
let returnTo: HTMLElement | null = null;
const sync = () => (hovered || focused ? queue.pause() : queue.resume());

function setHovered(value: boolean) {
  hovered = value;
  sync();
}
function onFocusIn(event: FocusEvent) {
  if (!focused) returnTo = event.relatedTarget as HTMLElement | null;
  focused = true;
  sync();
}
function onFocusOut(event: FocusEvent) {
  if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node)) {
    focused = false;
    sync();
  }
}
function close() {
  const current = state.value.current;
  if (!current) return;
  queue.dismiss(current.id);
  focused = false;
  sync();
  if (returnTo?.isConnected) returnTo.focus();
}
</script>

<template>
  <slot />
  <!-- Anfitrión único: región status siempre presente; un aviso cada vez; no toma el foco -->
  <div ref="home" class="ds-snackbar-host">
    <div
      ref="snackbar"
      class="ds-snackbar"
      :data-open="state.current ? '' : undefined"
      @pointerenter="setHovered(true)"
      @pointerleave="setHovered(false)"
      @focusin="onFocusIn"
      @focusout="onFocusOut"
    >
      <p class="ds-snackbar__message" role="status">{{ (ready && state.current?.message) || '' }}</p>
      <button
        v-if="state.current?.dismissible"
        class="ds-snackbar__close"
        type="button"
        :aria-label="closeLabel"
        @click="close"
      >
        <span class="ds-snackbar__close-icon" aria-hidden="true"></span>
      </button>
    </div>
  </div>
</template>
