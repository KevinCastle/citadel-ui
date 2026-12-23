// Ejemplos de la portada. Son los del README, reducidos a un campo y un botón.
export const SNIPPETS = [
  {
    name: 'React', file: 'Preferencias.tsx', demo: 'React', page: './react.html',
    code: `import '@kevincastle/citadel-css';
import { useState } from 'react';
import { Button, InputText } from '@kevincastle/citadel-react';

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
    name: 'Vue', file: 'Preferencias.vue', demo: 'Vue', page: './vue.html',
    code: `<script setup lang="ts">
import '@kevincastle/citadel-css';
import { ref } from 'vue';
import { Button, InputText } from '@kevincastle/citadel-vue';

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
    name: 'Astro', file: 'preferencias.astro', demo: 'HTML', page: './html.html',
    code: `---
import '@kevincastle/citadel-css';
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
