# Button

Ejecuta una acción explícita. El texto dice qué cambiará al activarlo.

## Cuándo usarlo

Reservarlo para acciones como guardar o descartar. Para ir a otra página, usar un enlace.

## Anatomía y presentación

Etiqueta obligatoria, icono decorativo opcional, indicador de progreso opcional y anillo de foco exterior. La acción principal tiene mayor énfasis visual.

Cuatro énfasis: `primary` (relleno de acento, una por pantalla), `secondary` (borde, el resto de acciones), `quiet` (sin borde ni fondo, acciones de baja prioridad) y `critical` (relleno de peligro, acciones destructivas con un verbo explícito). Dos tamaños: `md` (44 px) y `sm` (32 px, para barras y tablas densas). Puede ocupar todo el ancho (`block`), útil en móvil o en formularios estrechos.

## Contrato propuesto

label: texto (contenido en React, slot por defecto en Vue) · emphasis: primary | secondary | quiet | critical (inicial: secondary) · size: sm | md (inicial: md) · block: boolean · icon: elemento decorativo (prop en React, slot `#icon` en Vue) · iconPosition: start | end (inicial: start) · type: button | submit (inicial: button) · busy: boolean · disabled: boolean. Comunica activación mediante el evento nativo.

Nombres por framework y motivo de cada cambio: [Diferencias con las fichas](../../../README.md#diferencias-con-las-fichas).

## Estados y transiciones

En reposo admite activación. Mientras guarda, conserva el nombre y la anchura. Bloquea nuevas activaciones hasta recibir éxito o error.

## Interacción y accesibilidad

Usar button nativo. Enter y Espacio activan. Si la operación empieza con foco, conservarlo durante la espera. Para busy, exponer aria-disabled y bloquear también el envío desde el formulario.

## Ejemplo en el proyecto piloto

«Guardar preferencias» envía el formulario. Durante la petición conserva su texto y el formulario comunica el resultado.

## Uso

React:

```tsx
import { Button } from '@kevincastle/citadel-react';

export function Acciones({ saving, onDiscard }: { saving: boolean; onDiscard: () => void }) {
  return (
    <>
      <Button type="submit" emphasis="primary" busy={saving}>Guardar preferencias</Button>
      <Button icon={<svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" /></svg>} onClick={onDiscard}>
        Descartar cambios
      </Button>
    </>
  );
}
```

Vue:

```vue
<script setup lang="ts">
import { Button } from '@kevincastle/citadel-vue';

defineProps<{ saving: boolean }>();
const emit = defineEmits<{ discard: [] }>();
</script>

<template>
  <Button type="submit" emphasis="primary" :busy="saving">Guardar preferencias</Button>
  <Button @click="emit('discard')">
    <template #icon>
      <svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" /></svg>
    </template>
    Descartar cambios
  </Button>
</template>
```

## Criterios de aceptación

- [x] Un botón secundario situado dentro de un formulario no lo envía por accidente.
- [x] Dos activaciones rápidas mientras hay una petición producen un único guardado.
- [x] El foco sigue siendo visible al navegar con Tab.
- [x] Con icono, el nombre accesible es solo el texto.
- [ ] `critical` y `primary` se distinguen del resto también en colores forzados. *El CSS tiene su regla; falta probarlo con contraste alto real o con la emulación de Chrome DevTools.*

[Volver al índice](../README.md)
