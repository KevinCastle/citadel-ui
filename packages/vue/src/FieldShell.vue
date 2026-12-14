<script setup lang="ts">
// Interno: estructura de etiqueta, control, ayuda y error.
defineProps<{
  label: string;
  controlId: string;
  hint?: string;
  error?: string;
  hintId?: string;
  errorId?: string;
  required?: boolean;
}>();
</script>

<template>
  <div class="ds-field">
    <!-- Con #label-action (p. ej. botón de ayuda), la acción queda fuera del <label> -->
    <div v-if="$slots['label-action']" class="ds-field__label-row">
      <label class="ds-field__label" :for="controlId">
        <slot name="label">{{ label }}</slot>
        <span v-if="required" class="ds-field__required" aria-hidden="true">*</span>
      </label>
      <slot name="label-action" />
    </div>
    <label v-else class="ds-field__label" :for="controlId">
      <slot name="label">{{ label }}</slot>
      <span v-if="required" class="ds-field__required" aria-hidden="true">*</span>
    </label>
    <slot />
    <p v-if="hintId" :id="hintId" class="ds-field__hint">
      <slot name="hint">{{ hint }}</slot>
    </p>
    <p v-if="errorId" :id="errorId" class="ds-field__error">
      <slot name="error">{{ error }}</slot>
    </p>
  </div>
</template>
