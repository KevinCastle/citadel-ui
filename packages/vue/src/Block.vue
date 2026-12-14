<script setup lang="ts">
import { computed, useId, useSlots } from 'vue';

defineOptions({ name: 'DsBlock' });

const props = withDefaults(
  defineProps<{
    /** Con título, el bloque es una `section` etiquetada por su encabezado; sin título, un `div`. */
    title?: string;
    /** Nivel del encabezado según la página que contiene el bloque. */
    headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  }>(),
  { headingLevel: 2 },
);

const slots = useSlots();
const titleId = `ds-block-${useId()}`;
const hasTitle = computed(() => Boolean(props.title || slots.title));
</script>

<template>
  <component
    :is="hasTitle ? 'section' : 'div'"
    class="ds-block"
    :aria-labelledby="hasTitle ? titleId : undefined"
  >
    <header v-if="hasTitle" class="ds-block__header">
      <component :is="`h${headingLevel}`" :id="titleId" class="ds-block__title">
        <slot name="title">{{ title }}</slot>
      </component>
    </header>
    <div class="ds-block__body">
      <slot />
    </div>
    <footer v-if="slots.footer" class="ds-block__footer">
      <slot name="footer" />
    </footer>
  </component>
</template>
