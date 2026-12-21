<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, onUnmounted, ref } from 'vue';
import Button from './Button.vue';

defineOptions({ name: 'DsBanner' });

export interface BannerAction {
  label: string;
  /** Si devuelve una promesa, el botón queda ocupado hasta que termine: no hay reintentos duplicados. */
  run: () => void | Promise<unknown>;
}

const props = withDefaults(
  defineProps<{
    /** Texto del mensaje. Se puede omitir si se usa el slot `message`, para contenido con formato. */
    message?: string;
    tone?: 'info' | 'warning' | 'error';
    action?: BannerAction;
    /** `off`: lectura normal. `polite` / `assertive`: se anuncia al aparecer. */
    announce?: 'off' | 'polite' | 'assertive';
    /** Si el foco estaba dentro del banner cuando se retira, se mueve aquí. */
    restoreFocusTo?: () => HTMLElement | null | undefined;
  }>(),
  { tone: 'info', announce: 'off' },
);

const root = ref<HTMLDivElement>();
const role = computed(() => (props.announce === 'assertive' ? 'alert' : props.announce === 'polite' ? 'status' : undefined));

// Región viva: se monta vacía y el mensaje se inserta después, para que se anuncie.
const ready = ref(props.announce === 'off');
onMounted(() => nextTick(() => (ready.value = true)));

const running = ref(false);
async function runAction() {
  if (!props.action || running.value) return;
  const result = props.action.run();
  if (result instanceof Promise) {
    running.value = true;
    try {
      await result;
    } finally {
      running.value = false;
    }
  }
}

let hadFocus = false;
onBeforeUnmount(() => {
  hadFocus = Boolean(root.value?.contains(document.activeElement));
});
onUnmounted(() => {
  const active = document.activeElement;
  if (hadFocus && (!active || active === document.body)) props.restoreFocusTo?.()?.focus();
});
</script>

<template>
  <div ref="root" class="ds-banner" :data-tone="tone">
    <!-- La región viva es solo el mensaje: el texto del botón no se anuncia -->
    <p class="ds-banner__message" :role="role">
      <template v-if="ready"><slot name="message"><slot>{{ message }}</slot></slot></template>
    </p>
    <div v-if="action" class="ds-banner__action">
      <Button :busy="running" @click="runAction">{{ action.label }}</Button>
    </div>
  </div>
</template>
