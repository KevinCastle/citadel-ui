# InputTextArea

Permite redactar un texto de extensión y estructura libres.

## Cuándo usarlo

Adecuado para notas que pueden contener párrafos. La primera versión admite texto plano.

## Anatomía y presentación

Etiqueta, área con un mínimo de tres líneas y ayuda o error. Permitir ampliación vertical cuando el navegador la soporte.

## Contrato propuesto

label, value: texto · rows: entero positivo (inicial: 3) · hint, error: texto opcional · disabled, required, readOnly: boolean. Notifica el texto, con sus saltos de línea, con `onValueChange` (React) o `v-model` (Vue). En Vue, `readOnly` se escribe `readonly`.

Nombres por framework y motivo de cada cambio: [Diferencias con las fichas](../../../README.md#diferencias-con-las-fichas).

## Estados y transiciones

Vacía, con contenido, enfocada, inválida o deshabilitada. El redimensionamiento no modifica el valor.

## Interacción y accesibilidad

Usar textarea con etiqueta asociada. Enter inserta una línea y Tab avanza. Aplicar el mismo contrato de ayuda y error que en InputText.

## Ejemplo en el proyecto piloto

«Nota para el resumen» admite una lista de ideas separadas por saltos de línea.

## Uso

React:

```tsx
import { useState } from 'react';
import { InputTextArea } from '@kevincastle/citadel-react';

export function Nota() {
  const [note, setNote] = useState('');
  return (
    <InputTextArea label="Nota para el resumen" hint="Puedes escribir una idea por línea." rows={5} value={note} onValueChange={setNote} />
  );
}
```

Vue:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { InputTextArea } from '@kevincastle/citadel-vue';

const note = ref('');
</script>

<template>
  <InputTextArea v-model="note" label="Nota para el resumen" hint="Puedes escribir una idea por línea." :rows="5" />
</template>
```

## Criterios de aceptación

- [x] Pegar dos párrafos y guardar conserva los saltos de línea.
- [x] Enter dentro del área permite seguir escribiendo sin enviar el formulario.
- [x] Al aumentar el zoom sigue siendo posible leer y corregir todo el texto.

[Volver al índice](../README.md)
