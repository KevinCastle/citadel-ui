# RadioButton

Presenta opciones mutuamente excluyentes como un grupo visible.

## Cuándo usarlo

Útil para comparar dos o tres alternativas. La elección forma parte del borrador hasta guardar.

## Anatomía y presentación

Un fieldset con legend común y un control etiquetado por opción. Reservar sitio para textos que pasen a dos líneas.

## Contrato propuesto

Por opción: name, value, label: texto · checked, disabled: boolean. El consumidor mantiene un único valor seleccionado por grupo y escucha change.

Por grupo, con `RadioGroup` (la forma recomendada): legend: texto · value: valor elegido o null · name: opcional, único por instancia si se omite · disabled: boolean. Notifica el valor con `onValueChange` (React) o `v-model` (Vue).

Nombres por framework y motivo de cada cambio: [Diferencias con las fichas](../../../README.md#diferencias-con-las-fichas).

## Estados y transiciones

El grupo empieza vacío o con una selección válida. Elegir otra opción desmarca la anterior. Una opción inhabilitada conserva su etiqueta.

## Interacción y accesibilidad

Usar radios nativos con el mismo name dentro del grupo. Mantener el comportamiento nativo de Tab, flechas y Espacio. Asignar un name distinto a cada grupo independiente.

## Ejemplo en el proyecto piloto

«Extensión del resumen» ofrece «Breve» y «Detallada».

## Uso

React:

```tsx
import { useState } from 'react';
import { RadioButton, RadioGroup } from '@kevincastle/citadel-react';

export function Extension() {
  const [length, setLength] = useState<string | null>('brief');
  return (
    <RadioGroup legend="Extensión del resumen" value={length} onValueChange={setLength}>
      <RadioButton value="brief" label="Breve" />
      <RadioButton value="detailed" label="Detallada" />
    </RadioGroup>
  );
}
```

Vue:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { RadioButton, RadioGroup } from '@kevincastle/citadel-vue';

const length = ref<string | null>('brief');
</script>

<template>
  <RadioGroup v-model="length" legend="Extensión del resumen">
    <RadioButton value="brief" label="Breve" />
    <RadioButton value="detailed" label="Detallada" />
  </RadioGroup>
</template>
```

## Criterios de aceptación

- [x] Las flechas permiten cambiar entre opciones habilitadas.
- [x] Nunca quedan dos opciones marcadas en el mismo grupo.
- [ ] El lector comunica la etiqueta del grupo, la opción y su estado. *Falta comprobarlo con VoiceOver. Las pruebas verifican el nombre del grupo y el estado de cada opción en el DOM.*

[Volver al índice](../README.md)
