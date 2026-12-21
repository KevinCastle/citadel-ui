# CheckBox

Representa una elección independiente que puede combinarse con otras.

## Cuándo usarlo

Usarla al seleccionar contenidos para un envío posterior. El estado mixto sirve para un control que resume varias elecciones.

## Anatomía y presentación

Casilla visible, marca o guion y etiqueta pulsable. La marca diferencia los estados incluso en escala de grises.

## Contrato propuesto

label: texto · checked: boolean · mixed, disabled: boolean. Notifica el siguiente booleano con `onCheckedChange` (React) o `v-model` (Vue). En estado mixto, la primera activación solicita true.

Nombres por framework y motivo de cada cambio: [Diferencias con las fichas](../../../README.md#diferencias-con-las-fichas).

## Estados y transiciones

Desmarcada ↔ marcada. Mixta → marcada. El consumidor recalcula mixed cuando cambian los elementos del grupo.

## Interacción y accesibilidad

Usar input type=checkbox, label asociado y propiedad DOM indeterminate para mixed. Tab enfoca la casilla y Espacio cambia el estado.

## Ejemplo en el proyecto piloto

«Incluir tareas terminadas» se guarda junto al resto de preferencias.

## Uso

React:

```tsx
import { useState } from 'react';
import { CheckBox } from '@kevincastle/citadel-react';

export function Tareas() {
  const [done, setDone] = useState(false);
  const [notes, setNotes] = useState(true);
  const setAll = (value: boolean) => { setDone(value); setNotes(value); };
  return (
    <>
      <CheckBox label="Incluir todo" checked={done && notes} mixed={done !== notes} onCheckedChange={setAll} />
      <CheckBox label="Incluir tareas terminadas" checked={done} onCheckedChange={setDone} />
      <CheckBox label="Incluir notas" checked={notes} onCheckedChange={setNotes} />
    </>
  );
}
```

Vue:

```vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import { CheckBox } from '@kevincastle/citadel-vue';

const done = ref(false);
const notes = ref(true);
const all = computed({
  get: () => done.value && notes.value,
  set: (value) => { done.value = value; notes.value = value; },
});
</script>

<template>
  <CheckBox v-model="all" label="Incluir todo" :mixed="done !== notes" />
  <CheckBox v-model="done" label="Incluir tareas terminadas" />
  <CheckBox v-model="notes" label="Incluir notas" />
</template>
```

## Criterios de aceptación

- [x] Pulsar la etiqueta y pulsar Espacio producen una transición por activación.
- [ ] El lector distingue nombre, estado marcado y estado mixto. *Falta comprobarlo con VoiceOver. Las pruebas verifican nombre, estado marcado y estado mixto en el DOM.*
- [x] Una casilla deshabilitada conserva el valor y no emite cambios.

[Volver al índice](../README.md)
