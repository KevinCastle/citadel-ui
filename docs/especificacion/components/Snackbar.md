# Snackbar

Confirma brevemente una operación completada sin interrumpir la siguiente tarea.

## Cuándo usarlo

Usarlo para información reciente que permanece verificable en pantalla. Reservar errores persistentes para Banner.

## Anatomía y presentación

Una línea de mensaje que puede envolver y botón de cierre opcional. Un aviso visible cada vez.

## Contrato propuesto

message: texto · durationMs: entero positivo o Infinity, que lo deja fijo hasta cerrarlo (inicial: 6000) · dismissible: boolean (inicial: true). Se avisa con `useSnackbar().notify(message, opciones)`; `SnackbarProvider` es el anfitrión y fija los valores iniciales de las opciones y `closeLabel`, el nombre del botón de cierre. El anfitrión recibe avisos, encola mensajes distintos y agrupa duplicados consecutivos.

Nombres por framework y motivo de cada cambio: [Diferencias con las fichas](../../../README.md#diferencias-con-las-fichas).

## Estados y transiciones

En espera → visible → cerrado. Pausar el plazo con puntero encima o foco dentro. Reanudar con el tiempo restante.

## Interacción y accesibilidad

Mantener una región status con anuncio cortés. El aviso no toma el foco al aparecer. Con un modal abierto, mostrarlo dentro de él para que se vea, se anuncie y se pueda cerrar. Un resultado imprescindible debe quedar también visible en la página.

## Ejemplo en el proyecto piloto

Al guardar, «Preferencias guardadas» aparece mientras el badge pasa a «Guardado».

## Uso

React:

```tsx
import { Button, SnackbarProvider, useSnackbar } from '@kevincastle/citadel-react';

function Guardar() {
  const { notify } = useSnackbar();
  return <Button onClick={() => notify('Preferencias guardadas')}>Guardar preferencias</Button>;
}

export function App() {
  return (
    <SnackbarProvider>
      <Guardar />
    </SnackbarProvider>
  );
}
```

Vue:

```vue
<!-- Guardar.vue, en cualquier punto dentro de <SnackbarProvider> -->
<script setup lang="ts">
import { Button, useSnackbar } from '@kevincastle/citadel-vue';

const { notify } = useSnackbar();
</script>

<template>
  <Button @click="notify('Preferencias guardadas')">Guardar preferencias</Button>
</template>
```

`SnackbarProvider` va una sola vez, en la raíz de la aplicación ([Instalación y uso](../../../README.md#instalación-y-uso)). `notify` acepta opciones por aviso, por ejemplo `notify('Copia lista', { durationMs: Infinity })`, y devuelve un id para `dismiss(id)`.

## Criterios de aceptación

- [ ] El lector anuncia cada confirmación una vez. *Falta comprobarlo con VoiceOver. Las pruebas verifican una única región `status`, siempre montada, y el agrupado de duplicados.*
- [x] El foco permanece en el control usado para guardar.
- [x] El aviso respeta pausa y reanudación y el segundo mensaje espera al primero.

[Volver al índice](../README.md)
