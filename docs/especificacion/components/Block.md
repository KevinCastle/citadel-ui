# Block

Agrupa contenido relacionado en una superficie con jerarquía clara.

## Cuándo usarlo

Usarlo para dividir ajustes por temas. Los controles internos conservan su propia interacción.

## Anatomía y presentación

Encabezado opcional, cuerpo y pie opcional. Una columna en anchos pequeños. La altura se adapta al contenido.

## Contrato propuesto

title: texto opcional (en Vue, también slot `#title`) · headingLevel: 1 a 6, según la página (inicial: 2) · body: contenido (hijos en React, slot por defecto en Vue) · footer: contenido opcional (prop en React, slot `#footer` en Vue). El contenedor no emite acciones.

Nombres por framework y motivo de cada cambio: [Diferencias con las fichas](../../../README.md#diferencias-con-las-fichas).

## Estados y transiciones

La superficie permanece estable cuando el cuerpo cambia de tamaño o aparecen errores. No requiere estados de selección.

## Interacción y accesibilidad

Con título puede ser section etiquetada por su encabezado. Usar div si solo agrupa visualmente. El contenedor no introduce una parada de Tab.

## Ejemplo en el proyecto piloto

«Contenido del resumen» reúne formato, día y tareas terminadas.

## Uso

React:

```tsx
import { Block, Button, InputText } from '@kevincastle/citadel-react';

export function Contenido() {
  return (
    <Block title="Contenido del resumen" headingLevel={2} footer={<Button emphasis="primary">Guardar preferencias</Button>}>
      <InputText label="Nombre del espacio" />
    </Block>
  );
}
```

Vue:

```vue
<script setup lang="ts">
import { Block, Button, InputText } from '@kevincastle/citadel-vue';
</script>

<template>
  <Block title="Contenido del resumen" :heading-level="2">
    <InputText label="Nombre del espacio" />
    <template #footer>
      <Button emphasis="primary">Guardar preferencias</Button>
    </template>
  </Block>
</template>
```

## Criterios de aceptación

- [x] Tab llega directamente al primer control interior.
- [x] El encabezado sigue el nivel de la página que contiene el bloque.
- [x] A 320 px de ancho las etiquetas largas se ajustan sin cortar acciones.

[Volver al índice](../README.md)
