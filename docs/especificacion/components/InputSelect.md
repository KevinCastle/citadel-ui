# InputSelect

Elige un valor de un catálogo corto y cerrado.

## Cuándo usarlo

Preferirlo cuando las opciones ocupan demasiado espacio como radios y solo se elige una. La búsqueda queda fuera de la primera versión.

## Anatomía y presentación

Etiqueta, select nativo, opción inicial siempre presente y ayuda o error vinculados. Cada opción tiene clave estable y texto legible.

## Contrato propuesto

label: texto · options: lista de {value, label, disabled?} · value: clave o null · placeholder: texto de la opción inicial (inicial: «Selecciona una opción») · required, disabled: boolean · hint, error: texto opcional. Notifica la clave, o null al volver a la opción inicial, con `onValueChange` (React) o `v-model` (Vue).

Nombres por framework y motivo de cada cambio: [Diferencias con las fichas](../../../README.md#diferencias-con-las-fichas).

## Estados y transiciones

Sin selección, seleccionado, inválido y deshabilitado. Si desaparece el valor seleccionado, el consumidor vuelve a null y solicita nueva elección.

## Interacción y accesibilidad

Conservar el selector del navegador y su navegación por teclado. No interceptar flechas ni Escape. La opción inicial representa null y no satisface required.

## Ejemplo en el proyecto piloto

«Día de entrega» ofrece los siete días. Se guarda la clave «fri» aunque la interfaz muestre «Viernes».

## Uso

React:

```tsx
import { useState } from 'react';
import { InputSelect } from '@kevincastle/citadel-react';

const DAYS = [
  { value: 'mon', label: 'Lunes' },
  { value: 'fri', label: 'Viernes' },
];

export function Dia() {
  const [day, setDay] = useState<string | null>(null);
  return <InputSelect label="Día de entrega" options={DAYS} required value={day} onValueChange={setDay} />;
}
```

Vue:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { InputSelect } from '@kevincastle/citadel-vue';

const DAYS = [
  { value: 'mon', label: 'Lunes' },
  { value: 'fri', label: 'Viernes' },
];
const day = ref<string | null>(null);
</script>

<template>
  <InputSelect v-model="day" label="Día de entrega" :options="DAYS" required />
</template>
```

## Criterios de aceptación

- [x] Seleccionar Viernes emite la clave correspondiente una sola vez.
- [ ] Se puede abrir y elegir con teclado y con el selector móvil del sistema. *Es un select nativo; falta probarlo en un navegador con teclado y en un móvil con el selector del sistema.*
- [x] Un valor inicial vacío no supera la validación obligatoria.

[Volver al índice](../README.md)
