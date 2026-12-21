# Tooltip

Añade una explicación breve a un control que ya tiene nombre y función comprensibles.

## Cuándo usarlo

Usarlo para ayuda secundaria. Si la información es necesaria para completar el campo, dejarla visible junto a él.

## Anatomía y presentación

Disparador existente y burbuja de solo texto colocada dentro de los límites visibles. Sin enlaces ni botones dentro.

## Contrato propuesto

text: texto · trigger: un único elemento enfocable (el hijo en React; en Vue, el elemento del slot que recibe `triggerProps` con `v-bind`) · placement: auto | above | below (inicial: auto) · openDelay: milisegundos de espera con puntero (inicial: 300). Asociar un ID único sin borrar descripciones previas del control; en Vue, esas descripciones se pasan con `describedby`.

Nombres por framework y motivo de cada cambio: [Diferencias con las fichas](../../../README.md#diferencias-con-las-fichas).

## Estados y transiciones

Mostrar al recibir foco o hover. Mantener visible al mover el puntero a la burbuja. Escape lo oculta hasta una nueva entrada o foco.

## Interacción y accesibilidad

El disparador conserva el foco. Asociar el texto con aria-describedby y usar role=tooltip. En pantallas táctiles la tarea debe completarse con la información visible.

## Ejemplo en el proyecto piloto

La ayuda de «Día de entrega» aclara que el resumen usa la zona horaria del espacio.

## Uso

React:

```tsx
import { Tooltip } from '@kevincastle/citadel-react';

export function Ayuda() {
  return (
    <Tooltip text="Se usa la zona horaria del espacio.">
      <button type="button" className="ds-help-button" aria-label="Ayuda sobre el día de entrega">?</button>
    </Tooltip>
  );
}
```

Vue:

```vue
<script setup lang="ts">
import { Tooltip } from '@kevincastle/citadel-vue';
</script>

<template>
  <Tooltip v-slot="{ triggerProps }" text="Se usa la zona horaria del espacio.">
    <button v-bind="triggerProps" type="button" class="ds-help-button" aria-label="Ayuda sobre el día de entrega">?</button>
  </Tooltip>
</template>
```

Para ponerlo junto a la etiqueta de un campo, pásalo por `labelAction` (React) o el slot `#label-action` (Vue) de InputText, InputTextArea o InputSelect.

## Criterios de aceptación

- [x] La explicación se obtiene tanto con teclado como con puntero.
- [x] Escape cierra y el foco sigue en el disparador.
- [x] Con el disparador en un borde, el texto se recoloca y sigue legible.

[Volver al índice](../README.md)
