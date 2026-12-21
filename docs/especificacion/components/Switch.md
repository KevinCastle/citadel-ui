# Switch

Activa o desactiva una preferencia cuyo efecto es inmediato.

## Cuándo usarlo

Usarlo para un cambio aplicable en el momento. Para elecciones pendientes de enviar, usar CheckBox.

## Anatomía y presentación

Etiqueta estable y pista con indicador en dos posiciones. La posición expresa el estado además del color.

## Contrato propuesto

label: texto · on, disabled, pending: boolean. Notifica requestChange (`onRequestChange` en React, `@request-change` en Vue) con el valor solicitado. El consumidor confirma el valor o restaura el anterior si falla.

Nombres por framework y motivo de cada cambio: [Diferencias con las fichas](../../../README.md#diferencias-con-las-fichas).

## Estados y transiciones

Apagado ↔ encendido. Durante una actualización pendiente se bloquean solicitudes repetidas. Ante error, restaurar el estado confirmado y explicarlo.

## Interacción y accesibilidad

Exponer rol switch, nombre estable y estado (el `checked` nativo, sin aria-checked). Usar un único mecanismo de activación con Espacio. Mantener el foco mientras se confirma la solicitud.

## Ejemplo en el proyecto piloto

«Vista previa en vivo» enciende la vista previa al instante. Se mantiene fuera del formulario de guardado.

## Uso

React:

```tsx
import { useState } from 'react';
import { Banner, Switch } from '@kevincastle/citadel-react';

export function VistaPrevia({ save }: { save: (on: boolean) => Promise<void> }) {
  const [on, setOn] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function request(next: boolean) {
    setOn(next);
    setPending(true);
    try {
      await save(next);
      setFailed(false);
    } catch {
      setOn(!next);
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Switch label="Vista previa en vivo" on={on} pending={pending} onRequestChange={request} />
      {failed && <Banner tone="warning" announce="polite" message="No se pudo cambiar la vista previa." />}
    </>
  );
}
```

Vue:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Banner, Switch } from '@kevincastle/citadel-vue';

const props = defineProps<{ save: (on: boolean) => Promise<void> }>();
const on = ref(false);
const pending = ref(false);
const failed = ref(false);

async function request(next: boolean) {
  on.value = next;
  pending.value = true;
  try {
    await props.save(next);
    failed.value = false;
  } catch {
    on.value = !next;
    failed.value = true;
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <Switch label="Vista previa en vivo" :on="on" :pending="pending" @request-change="request" />
  <Banner v-if="failed" tone="warning" announce="polite" message="No se pudo cambiar la vista previa." />
</template>
```

## Criterios de aceptación

- [ ] El lector distingue encendido y apagado con la misma etiqueta. *Falta comprobarlo con VoiceOver. Las pruebas verifican rol, estado y etiqueta estable en el DOM.*
- [x] Un fallo de persistencia restaura el valor anterior e informa del error.
- [x] Una activación por teclado produce una sola solicitud.

[Volver al índice](../README.md)
