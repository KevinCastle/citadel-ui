# @kevincastle/citadel-vue

Componentes Vue 3.5 de CitadelUI, un sistema de diseño accesible y adaptable a cualquier marca.

```bash
npm install @kevincastle/citadel-vue @kevincastle/citadel-css
```

Importa los estilos una sola vez, en la entrada de la aplicación, y pon la clase `ds-root` en `<body>`:

```ts
import '@kevincastle/citadel-css';
import { createApp, h } from 'vue';
import { SnackbarProvider } from '@kevincastle/citadel-vue';
import App from './App.vue';

createApp({ render: () => h(SnackbarProvider, null, () => h(App)) }).mount('#app');
```

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { InputText } from '@kevincastle/citadel-vue';

const name = ref('');
</script>

<template>
  <InputText v-model="name" label="Nombre del espacio" />
</template>
```

Incluye Button, IconButton, InputText, InputTextArea, InputSelect, CheckBox, RadioButton, Switch, Block, Badge, Banner, Modal, Snackbar y Tooltip.

## Más información

Documentación, fichas de los componentes y temas: [github.com/KevinCastle/citadel-ui](https://github.com/KevinCastle/citadel-ui#readme). Licencia MIT.
