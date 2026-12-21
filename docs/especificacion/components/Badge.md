# Badge

Muestra un estado breve junto al elemento que describe.

## Cuándo usarlo

Útil para indicar que existen cambios locales. El texto debe ser comprensible fuera de su color.

## Anatomía y presentación

Texto corto dentro de una forma compacta. Permitir que crezca con el tamaño del texto del usuario.

## Contrato propuesto

text: texto obligatorio (contenido en React, slot por defecto en Vue) · tone: neutral | positive | attention (inicial: neutral). Presentación informativa sin eventos.

Nombres por framework y motivo de cada cambio: [Diferencias con las fichas](../../../README.md#diferencias-con-las-fichas).

## Estados y transiciones

El consumidor actualiza texto y tono juntos al cambiar el estado. Un badge por sí solo no genera avisos en vivo.

## Interacción y accesibilidad

Usar texto normal. Mantener contraste legible y evitar tabindex. Si un cambio necesita anunciarse, coordinar un único aviso en la pantalla.

## Ejemplo en el proyecto piloto

Junto al título, «Sin guardar» pasa a «Guardado» cuando el servidor confirma.

## Uso

React:

```tsx
import { Badge } from '@kevincastle/citadel-react';

export function Estado({ dirty }: { dirty: boolean }) {
  return <Badge tone={dirty ? 'attention' : 'positive'}>{dirty ? 'Sin guardar' : 'Guardado'}</Badge>;
}
```

Vue:

```vue
<script setup lang="ts">
import { Badge } from '@kevincastle/citadel-vue';

defineProps<{ dirty: boolean }>();
</script>

<template>
  <Badge :tone="dirty ? 'attention' : 'positive'">{{ dirty ? 'Sin guardar' : 'Guardado' }}</Badge>
</template>
```

## Criterios de aceptación

- [x] El estado se entiende al quitar el color.
- [x] Con zoom al 200 % el texto permanece completo.
- [ ] Guardar produce un solo anuncio del resultado entre badge y snackbar. *Falta oírlo con un lector de pantalla. El badge no es región viva y el snackbar tiene una sola.*

[Volver al índice](../README.md)
