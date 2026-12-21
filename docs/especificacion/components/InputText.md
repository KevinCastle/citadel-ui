# InputText

Recoge un valor breve que cabe en una línea.

## Cuándo usarlo

Usarlo para un nombre de perfil o una búsqueda. Una nota de varias líneas corresponde a InputTextArea.

## Anatomía y presentación

Etiqueta persistente encima del campo, ayuda opcional y mensaje de error debajo. El placeholder solo ilustra un formato.

## Contrato propuesto

label, value: texto · required, disabled, readOnly: boolean · hint, error: texto opcional · type: text | email | search | tel | url | password (inicial: text). Notifica el texto sin transformar con `onValueChange` (React) o `v-model` (Vue). En Vue, `readOnly` se escribe `readonly`.

Nombres por framework y motivo de cada cambio: [Diferencias con las fichas](../../../README.md#diferencias-con-las-fichas).

## Estados y transiciones

Vacío → editado → validado. Tras un envío inválido, mantener el valor y mostrar cómo corregirlo. El consumidor decide cuándo validar.

## Interacción y accesibilidad

Asociar label e input por identificador único. Vincular ayuda y error con aria-describedby. Aplicar aria-invalid cuando haya un error visible.

## Ejemplo en el proyecto piloto

«Nombre del espacio» contiene «Taller de dibujo». Si está vacío al guardar, mostrar «Escribe un nombre para tu espacio».

## Uso

React:

```tsx
import { useState } from 'react';
import { InputText } from '@kevincastle/citadel-react';

export function Nombre() {
  const [name, setName] = useState('');
  return (
    <InputText
      label="Nombre del espacio"
      required
      value={name}
      onValueChange={setName}
      error={name.trim() ? undefined : 'Escribe un nombre para tu espacio'}
    />
  );
}
```

Vue:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { InputText } from '@kevincastle/citadel-vue';

const name = ref('');
</script>

<template>
  <InputText
    v-model="name"
    label="Nombre del espacio"
    required
    :error="name.trim() ? undefined : 'Escribe un nombre para tu espacio'"
  />
</template>
```

## Criterios de aceptación

- [x] Pulsar la etiqueta enfoca el campo correcto aunque haya varias instancias.
- [x] Un error mantiene el texto introducido y se puede identificar sin depender del color.
- [x] En modo de solo lectura el valor se puede enfocar y copiar.

[Volver al índice](../README.md)
