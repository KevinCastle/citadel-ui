// Ejemplos de la portada. Son los del README, reducidos a un campo y un botón.
export const SNIPPETS = [
  {
    install: 'npm install @kevcastles/citadel-react @kevcastles/citadel-css',
    name: 'React', file: 'Preferencias.tsx', demo: 'React', page: './react.html',
    code: `import '@kevcastles/citadel-css';
import { useState } from 'react';
import { Button, InputText } from '@kevcastles/citadel-react';

export function Preferencias() {
  const [name, setName] = useState('');

  return (
    <form>
      <InputText
        label="Nombre del espacio"
        required
        value={name}
        onValueChange={setName}
      />
      <Button type="submit" emphasis="primary">
        Guardar preferencias
      </Button>
    </form>
  );
}`,
  },
  {
    install: 'npm install @kevcastles/citadel-vue @kevcastles/citadel-css',
    name: 'Vue', file: 'Preferencias.vue', demo: 'Vue', page: './vue.html',
    code: `<script setup lang="ts">
import '@kevcastles/citadel-css';
import { ref } from 'vue';
import { Button, InputText } from '@kevcastles/citadel-vue';

const name = ref('');
</script>

<template>
  <form>
    <InputText
      v-model="name"
      label="Nombre del espacio"
      required
    />
    <Button type="submit" emphasis="primary">
      Guardar preferencias
    </Button>
  </form>
</template>`,
  },
  {
    install: 'npm install @kevcastles/citadel-css',
    name: 'Astro', file: 'preferencias.astro', demo: 'HTML', page: './html.html',
    code: `---
import '@kevcastles/citadel-css';
---
<body class="ds-root">
  <form method="post">
    <div class="ds-field">
      <label class="ds-field__label" for="nombre">
        Nombre del espacio
      </label>
      <input class="ds-input" id="nombre" name="nombre" required />
    </div>
    <button class="ds-button" data-emphasis="primary" type="submit">
      Guardar preferencias
    </button>
  </form>
</body>`,
  },
  {
    install: 'npm install @kevcastles/citadel-css',
    name: 'HTML', file: 'preferencias.html', demo: 'HTML', page: './html.html',
    code: `<link rel="stylesheet" href="citadel.css" />

<body class="ds-root">
  <form method="post">
    <div class="ds-field">
      <label class="ds-field__label" for="nombre">
        Nombre del espacio
      </label>
      <input class="ds-input" id="nombre" name="nombre" required />
    </div>
    <button class="ds-button" data-emphasis="primary" type="submit">
      Guardar preferencias
    </button>
  </form>
</body>`,
  },
];
