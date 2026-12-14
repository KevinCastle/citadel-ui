<script setup lang="ts">
defineOptions({ name: 'DsBadge' });

withDefaults(
  defineProps<{
    /** El texto debe entenderse sin el color. */
    tone?: 'neutral' | 'positive' | 'attention';
  }>(),
  { tone: 'neutral' },
);
</script>

<template>
  <!-- Informativo: no es enfocable ni anuncia cambios por sí solo. -->
  <span class="ds-badge" :data-tone="tone"><slot /></span>
</template>
