# Modal

Interrumpe una tarea para resolver una decisión que requiere atención exclusiva.

## Cuándo usarlo

Adecuado para confirmar el descarte de un borrador. Evitarlo para confirmaciones informativas.

## Anatomía y presentación

Título visible, cuerpo, acción segura inicial y acción de confirmación. Mantener las acciones alcanzables en ventanas de poca altura.

## Contrato propuesto

open: boolean · title: texto · body: contenido (hijos en React, slot por defecto en Vue) · cancelLabel, confirmLabel: texto obligatorio · actions: contenido opcional que sustituye las dos acciones (prop en React, slot `#actions` en Vue) · initialFocus: cancel | confirm | elemento (inicial: cancel; una referencia en React, una función en Vue) · returnFocus: función opcional que devuelve el destino si el disparador ya no puede recibir el foco · confirmEmphasis: primary | critical (inicial: primary). Comunica requestClose (`onRequestClose` en React, `@request-close` en Vue) con motivo cancel | confirm | escape.

Nombres por framework y motivo de cada cambio: [Diferencias con las fichas](../../../README.md#diferencias-con-las-fichas).

## Estados y transiciones

Cerrado → abierto → cerrado. El consumidor decide el resultado. En decisiones destructivas, Escape equivale a cancelar.

## Interacción y accesibilidad

Preferir dialog nativo con showModal(), nombre enlazado al título y fondo inerte. Al abrir, enfocar la acción segura. Al cerrar, volver al disparador o a un destino lógico si desapareció.

## Ejemplo en el proyecto piloto

«¿Descartar los cambios?» ofrece «Seguir editando» y «Descartar». El foco inicial queda en «Seguir editando».

## Uso

React:

```tsx
import { useState } from 'react';
import { Button, Modal } from '@kevincastle/citadel-react';

export function Descartar({ onDiscard }: { onDiscard: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Descartar cambios</Button>
      <Modal
        open={open}
        title="¿Descartar los cambios?"
        cancelLabel="Seguir editando"
        confirmLabel="Descartar"
        confirmEmphasis="critical"
        onRequestClose={(reason) => {
          setOpen(false);
          if (reason === 'confirm') onDiscard();
        }}
      >
        <p>Se recuperará la última versión guardada.</p>
      </Modal>
    </>
  );
}
```

Vue:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Button, Modal, type ModalCloseReason } from '@kevincastle/citadel-vue';

const emit = defineEmits<{ discard: [] }>();
const open = ref(false);

function onRequestClose(reason: ModalCloseReason) {
  open.value = false;
  if (reason === 'confirm') emit('discard');
}
</script>

<template>
  <Button @click="open = true">Descartar cambios</Button>
  <Modal
    :open="open"
    title="¿Descartar los cambios?"
    cancel-label="Seguir editando"
    confirm-label="Descartar"
    confirm-emphasis="critical"
    @request-close="onRequestClose"
  >
    <p>Se recuperará la última versión guardada.</p>
  </Modal>
</template>
```

## Criterios de aceptación

- [ ] Al abrir, el lector anuncia el título y el diálogo. *Falta comprobarlo con VoiceOver. Las pruebas verifican rol, nombre y descripción en el DOM.*
- [x] Tab y Mayús+Tab mantienen el foco dentro mientras está abierto.
- [x] Cancelar o pulsar Escape conserva el borrador y devuelve el foco a «Descartar cambios».

[Volver al índice](../README.md)
