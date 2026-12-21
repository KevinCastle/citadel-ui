# Banner

Mantiene visible información que afecta a una sección o al siguiente paso.

## Cuándo usarlo

Adecuado para un error que exige reintento. Para una confirmación breve, usar Snackbar.

## Anatomía y presentación

Título o frase principal, explicación y acción opcional. Reservar el tono más intenso para situaciones que requieren atención.

## Contrato propuesto

message: texto o contenido en línea (en Vue, prop de texto o slot `#message`) · tone: info | warning | error (inicial: info) · action: {label, run} opcional; si run devuelve una promesa, el botón queda ocupado hasta que termine · announce: off | polite | assertive (inicial: off) · restoreFocusTo: destino opcional del foco si el banner se retira con el foco dentro.

Nombres por framework y motivo de cada cambio: [Diferencias con las fichas](../../../README.md#diferencias-con-las-fichas).

## Estados y transiciones

Aparece al detectar la situación y permanece hasta resolverla. Durante un reintento, bloquear envíos duplicados.

## Interacción y accesibilidad

Para mensajes nuevos usar una región viva acorde a la urgencia. Mantener el foco del usuario. Mostrar el contenido que ya estaba al cargar como lectura normal.

## Ejemplo en el proyecto piloto

Si falla el guardado, mostrar «No se guardaron los cambios» con «Reintentar». El borrador sigue disponible.

## Uso

React:

```tsx
import { useRef, useState } from 'react';
import { Banner, Button } from '@kevincastle/citadel-react';

export function Guardado({ save }: { save: () => Promise<void> }) {
  const [failed, setFailed] = useState(false);
  const saveButton = useRef<HTMLButtonElement>(null);

  async function run() {
    try {
      await save();
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }

  return (
    <>
      {failed && (
        <Banner
          tone="error"
          announce="assertive"
          message={<span>No se guardaron los cambios de <strong>Taller de dibujo</strong>.</span>}
          action={{ label: 'Reintentar', run }}
          restoreFocusTo={() => saveButton.current}
        />
      )}
      <Button ref={saveButton} emphasis="primary" onClick={run}>Guardar preferencias</Button>
    </>
  );
}
```

Vue:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Banner, Button } from '@kevincastle/citadel-vue';

const props = defineProps<{ save: () => Promise<void> }>();
const failed = ref(false);
const saveButton = ref<InstanceType<typeof Button>>();

async function run() {
  try {
    await props.save();
    failed.value = false;
  } catch {
    failed.value = true;
  }
}
</script>

<template>
  <Banner
    v-if="failed"
    tone="error"
    announce="assertive"
    :action="{ label: 'Reintentar', run }"
    :restore-focus-to="() => saveButton?.$el"
  >
    <template #message>
      <span>No se guardaron los cambios de <strong>Taller de dibujo</strong>.</span>
    </template>
  </Banner>
  <Button ref="saveButton" emphasis="primary" @click="run">Guardar preferencias</Button>
</template>
```

Si el mensaje es solo texto, basta con `message="…"` en los dos. En Vue, el slot `#message` sustituye al prop, que solo se puede omitir si se usa el slot. El mensaje va dentro de un `<p>`: usa contenido en línea.

## Criterios de aceptación

- [x] El fallo puede comprenderse y resolverse usando teclado.
- [x] Un nuevo render con el mismo error no repite el anuncio.
- [x] Al confirmar el reintento se retira el banner y se conserva un destino de foco válido.

[Volver al índice](../README.md)
