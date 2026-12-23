# CitadelUI

Design system personal, multi-framework (React, Vue, Astro y HTML). Se publica en npm bajo el usuario `@kevincastle`, con paquetes `@kevincastle/citadel-*`.

La especificación de los 13 componentes está en [docs/especificacion](docs/especificacion/README.md).

## Paquetes

| Paquete | Qué contiene | Úsalo en |
|---|---|---|
| `@kevincastle/citadel-tokens` | Tokens en formato DTCG → variables CSS, JS/TS y JSON (Style Dictionary) | Cualquier lado |
| `@kevincastle/citadel-css` | Estilos de componentes en `@layer ds.*`, por clases `ds-*` y `data-*` | HTML, Astro, React, Vue |
| `@kevincastle/citadel-react` | Componentes React (≥18) | React |
| `@kevincastle/citadel-vue` | Componentes Vue 3.5 (SFC, `v-model`) | Vue, islas de Astro |
| `@kevincastle/citadel-core` | Lógica sin framework compartida por los adaptadores (cola del Snackbar, utilidades) | Interno (dependencia de react/vue) |
| `@kevincastle/citadel-theme` | Genera temas (white label): escalas OKLCH y roles con contraste verificado. API + CLI `citadel-theme` | Build del proyecto o navegador |

Los componentes de React y Vue **no importan CSS**: el consumidor importa `@kevincastle/citadel-css` una vez. Así lo estático (botón, campo, bloque) funciona también en Astro sin hidratar, con el mismo marcado (ver `apps/demo/html.html`).

Como todo vive en capas (`ds.tokens`, `ds.base`, `ds.components`), cualquier estilo del consumidor sin capa gana sin necesidad de `!important`.

Para cargar solo lo que usas, importa los tokens, la base y cada componente desde el mismo paquete:

```css
@import '@kevincastle/citadel-css/tokens.css';
@import '@kevincastle/citadel-css/base.css';
@import '@kevincastle/citadel-css/components/button.css';
```

Usa ese `tokens.css` y no el de `citadel-tokens`, que va sin capa: ganaría a `base.css` y anularía el ajuste de movimiento reducido.

## Instalación y uso

> Los paquetes **todavía no están publicados en npm**: estos comandos funcionarán a partir de la primera publicación. Hoy solo se usan dentro de este monorepo (ver `apps/demo`).

```bash
npm install @kevincastle/citadel-react @kevincastle/citadel-css   # React
npm install @kevincastle/citadel-vue @kevincastle/citadel-css     # Vue
npm install @kevincastle/citadel-css                              # HTML o Astro, solo clases
```

`citadel-css` es una dependencia *peer* de los paquetes de React y Vue: instálalo junto a ellos e impórtalo una sola vez, en la entrada de la aplicación. Pon la clase `ds-root` en `<body>` para aplicar la tipografía y el fondo del sistema.

`SnackbarProvider` va en la raíz, también una sola vez: es el anfitrión de los avisos, y `useSnackbar()` da un error si no lo encuentra por encima.

### React

```tsx
// main.tsx
import '@kevincastle/citadel-css';
import { useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, InputText, SnackbarProvider, useSnackbar } from '@kevincastle/citadel-react';

function App() {
  const { notify } = useSnackbar();
  const [name, setName] = useState('');

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    notify('Preferencias guardadas');
  }

  return (
    <form onSubmit={onSubmit}>
      <InputText label="Nombre del espacio" required value={name} onValueChange={setName} />
      <Button type="submit" emphasis="primary">Guardar preferencias</Button>
    </form>
  );
}

createRoot(document.getElementById('app')!).render(
  <SnackbarProvider>
    <App />
  </SnackbarProvider>,
);
```

### Vue

```ts
// main.ts
import '@kevincastle/citadel-css';
import { createApp, h } from 'vue';
import { SnackbarProvider } from '@kevincastle/citadel-vue';
import App from './App.vue';

createApp({ render: () => h(SnackbarProvider, null, () => h(App)) }).mount('#app');
```

```vue
<!-- App.vue -->
<script setup lang="ts">
import { ref } from 'vue';
import { Button, InputText, useSnackbar } from '@kevincastle/citadel-vue';

const { notify } = useSnackbar();
const name = ref('');
</script>

<template>
  <form @submit.prevent="notify('Preferencias guardadas')">
    <InputText v-model="name" label="Nombre del espacio" required />
    <Button type="submit" emphasis="primary">Guardar preferencias</Button>
  </form>
</template>
```

### HTML o Astro, solo con clases

```astro
---
// src/pages/index.astro
import '@kevincastle/citadel-css';
---
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <title>Preferencias</title>
  </head>
  <body class="ds-root">
    <form method="post">
      <div class="ds-field">
        <label class="ds-field__label" for="nombre">Nombre del espacio</label>
        <input class="ds-input" id="nombre" name="nombre" required aria-describedby="nombre-ayuda" />
        <p class="ds-field__hint" id="nombre-ayuda">Aparece como título del resumen.</p>
      </div>
      <button class="ds-button" data-emphasis="primary" type="submit">Guardar preferencias</button>
    </form>
  </body>
</html>
```

En HTML sin compilación, el marcado es el mismo: quita el bloque entre `---` y enlaza una copia de `node_modules/@kevincastle/citadel-css/dist/index.css` con `<link rel="stylesheet">`. Las clases dan el aspecto; el comportamiento de Snackbar, Tooltip y Modal lo ponen los paquetes de React y Vue.

**Componentes de Vue en Astro:** úsalos dentro de un `.vue` propio y pon ese componente en la página (`<Preferencias client:load />`). Si los escribes directamente en un `.astro` funcionan igual, pero `astro check` rechaza sus props: no entiende los tipos que `vue-tsc` genera para los componentes con slots.

Cada [ficha](docs/especificacion/README.md#catálogo) incluye un ejemplo de su componente en React y en Vue.

## Temas (white label)

Los colores tienen dos niveles:

- **Escalas** `--ds-{primary|secondary|neutral}-{50…950}`: la paleta de la marca.
- **Roles** `--ds-color-*` (`accent`, `ink`, `line`, `focus`…): lo único que usan los componentes. Cada rol apunta a un paso de escala.

Sin tema, se usa la paleta de foundations.md. Para una marca propia:

```bash
npx citadel-theme --primary "#0057B8" --secondary "#E4002B" --out src/tema.css
```

```css
@import '@kevincastle/citadel-css';
@import './tema.css';   /* sin capa: gana sobre los tokens por defecto */
```

`createTheme` (o la CLI):

1. genera cada escala desde un color (o desde anclas, o acepta una escala completa);
2. elige para cada rol el paso que cumple el contraste: `accent` usa **exactamente el color de marca si cumple 4.5:1 con texto blanco**, y si no, baja al primer paso más oscuro que cumpla;
3. hace lo mismo para el modo oscuro (ver abajo);
4. devuelve el CSS y un informe de los dos modos; la CLI sale con error si algo no cumple (salvo `--force`).

Temas acotados a una sección (varias marcas en una página):

```bash
npx citadel-theme --primary "#C2410C" --selector '[data-ds-theme="acme"]'
```

```html
<div data-ds-theme="acme">…</div>
```

Si sobrescribes variables a mano, hazlo en `:root` o en un elemento con `data-ds-theme`: ahí se vuelven a calcular los roles a partir de las escalas. Comprueba el contraste con `createTheme`, porque a mano nadie lo verifica. Para cambiar un rol suelto, sobrescribe su valor por modo (`--ds-light-accent`, `--ds-dark-accent`), no `--ds-color-accent`: los roles se vuelven a declarar en cada `data-ds-theme` y `data-ds-scheme`.

`danger`, `success` y `attention` no dependen de la marca: son fijos (uno por modo) para que un error siempre se lea como error.

Demo interactiva: `pnpm dev` → página **Temas**.

## Modo claro y oscuro

Por defecto **sigue al sistema**. Para forzarlo, en la página entera o en cualquier contenedor:

```html
<html data-ds-scheme="dark">            <!-- toda la página oscura -->
<section data-ds-scheme="light">…</section>  <!-- una isla clara dentro -->
```

Cómo funciona: el tema declara el valor de cada rol por modo (`--ds-light-*` y `--ds-dark-*`), cada rol es `light-dark(var(--ds-light-…), var(--ds-dark-…))` y el navegador elige según el `color-scheme` del elemento, que se hereda del contenedor más cercano con `data-ds-scheme` (o del sistema). Por eso el anidado funciona a cualquier profundidad y combina con `data-ds-theme`. `color-scheme` también adapta los controles nativos (menú del select, barras de desplazamiento). Requiere `light-dark()`: Chrome 123, Safari 17.5, Firefox 120 o posteriores.

Funciona también si tu compilador sustituye `light-dark()` por variables, como hace Vite 8 (Lightning CSS) con su objetivo por defecto: no hace falta configurar `build.cssTarget`.

En modo oscuro, `createTheme`:

- toma los fondos de los neutros oscuros (`canvas` 950, `surface` 900) y el texto de los claros;
- pone la marca en un tono claro con texto oscuro encima (`on-accent`): usa **el color exacto de la marca si cumple** (p. ej. un amarillo), y si no, el primer paso claro que cumpla desde el 400;
- `accent-hover` aclara en vez de oscurecer.

Solo modo claro: `createTheme({ schemes: 'light' })` o `citadel-theme --light-only`. El CSS lleva valores simples y `color-scheme: light`. Para la paleta por defecto, pon `data-ds-scheme="light"` en `<html>`.

Las pruebas de `@kevincastle/citadel-tokens` verifican el contraste en los dos modos (incluidos los tintes de Badge y Banner y la inversión de Tooltip y Snackbar). `@kevincastle/citadel-tokens` publica también `tokens-dark.json` con los valores finales del modo oscuro; `tokens.js` y `tokens.json` siguen siendo los del claro.

## Comandos

```bash
pnpm install
pnpm build       # tokens → css → react / vue
pnpm test        # contraste de tokens + pruebas de componentes (Vitest + Testing Library)
pnpm test:e2e       # Playwright + axe en Chromium, Firefox y WebKit (requiere build; la primera vez: pnpm --filter demo exec playwright install)
pnpm typecheck
pnpm lint           # ESLint: solo errores probables, sin formato
pnpm check:packages # publint: lo que se publicaría de cada paquete (requiere build)
pnpm dev         # demo en http://localhost:5180 (HTML, React y Vue)
```

El CI de GitHub ejecuta todo lo anterior y compila la demo en cada pull request y en `main`.

## Versiones y publicación

Los seis paquetes comparten versión (Changesets, grupo `fixed`).

```bash
pnpm changeset          # con cada cambio que afecte a quien usa los paquetes
pnpm version-packages   # aplica los cambios pendientes: versiones y CHANGELOG
pnpm release            # compila y publica en npm (requiere npm login)
```

La licencia es MIT ([LICENSE](LICENSE)). El CSS compilado incluye iconos de Phosphor, con su aviso en [THIRD-PARTY-NOTICES.md](packages/css/THIRD-PARTY-NOTICES.md).

## Decisiones

- **Comportamiento:** Zag.js solo para Tooltip (posicionamiento, retrasos, Escape, hover y foco). Modal con `<dialog>` nativo: trampa de foco, `inert` del fondo y Escape los da el navegador. Snackbar con cola propia en `@kevincastle/citadel-core`: el toast de Zag anida regiones vivas (riesgo de doble anuncio), no agrupa duplicados y trae textos en inglés; la cola propia son ~100 líneas probadas. Switch nativo (`<input type="checkbox" role="switch">`): el switch de Zag es un checkbox oculto sin `role="switch"`, así que no aportaba nada y el nativo funciona sin JS en Astro.
- **TypeScript 6.0** en vez de 7: `vue-tsc` y `tsup` todavía dependen de la API JS del compilador.
- **Contraste:** `packages/tokens/test` comprueba los objetivos de `foundations.md` con los valores reales; cambiar un color que los incumpla rompe `pnpm test`.
- **Iconos:** Phosphor (MIT). Los internos (tonos del Banner, error de campo, marca del CheckBox, cerrar del Snackbar) se escriben en `src` como `phosphor('nombre', 'grosor')` y `packages/css/build.mjs` los sustituye por el SVG de `@phosphor-icons/core`, así que no hay dependencia en tiempo de ejecución. Los iconos que pase el consumidor (Button `icon`, IconButton) se aceptan como elemento o slot; se recomienda `@phosphor-icons/react` / `@phosphor-icons/vue`. La flecha del select sigue dibujada con degradados para tomar el color del tema.
- **Modo oscuro con `light-dark()`:** una primera versión usaba `@media (prefers-color-scheme)` y selectores por `data-ds-scheme`, pero con selectores no se puede hacer que gane el ancestro más cercano: una isla oscura con tema propio dentro de una página forzada en claro salía clara. `light-dark()` lo resuelve el navegador por herencia de `color-scheme`. Los roles se declaran también en `[data-ds-scheme]` porque Lightning CSS sustituye `light-dark()` por variables que se resuelven donde se declara el rol; para que ahí no se pierda el tema, los roles son genéricos y lo propio de cada tema (`--ds-light-*`, `--ds-dark-*`) se hereda. Lo vigila `apps/demo/e2e/schemes.spec.ts` sobre CSS compilado por Vite sin configurar.
- **Marca del CheckBox:** la dibuja la etiqueta (`.ds-choice::before`, máscara de Phosphor) para usar `on-accent`, que cambia de blanco a oscuro según el modo; un SVG incrustado no puede usar variables CSS. Por eso el checkbox debe ir dentro de `.ds-choice` y ser su primer hijo.
- **Mensajes:** Banner es contenido en la página (no toma el foco; `announce` decide si es región viva y la región es solo el mensaje, no el botón). Snackbar es un anfitrión único con una región `status` siempre montada; un aviso a la vez, pausa con puntero o foco, no toma el foco. Con un `<dialog>` modal abierto, la región se traslada dentro de él, porque todo lo de fuera queda tapado e inerte. `durationMs: Infinity` lo deja fijo hasta cerrarlo.
- **Modal:** controlado (`open` + `onRequestClose(reason)` / `@request-close`). El modal solo informa `cancel`, `confirm` o `escape`; el consumidor decide. Al cerrar, el foco vuelve al disparador; si ya no existe o quedó deshabilitado, a `returnFocus`. En Safari, que no enfoca los botones al pulsarlos con el puntero, el disparador es el último elemento pulsado. También si el Modal se desmonta en vez de pasar a `open={false}`.
- **Tooltip en un Modal:** se posiciona con `fixed` para que el diálogo no lo recorte, y Escape cierra primero la ayuda y después el diálogo.
- **Foco:** siempre `outline` con `outline-offset`, nunca sobre `accent` (1.13:1).
- **Button critical:** relleno `danger` con texto `on-accent` (blanco en claro, oscuro en oscuro); el hover se mezcla hacia `ink`, así que el contraste solo sube. No hay rol `on-danger` propio mientras `on-accent` cumpla en los dos modos (lo vigila la prueba de contraste). En colores forzados, `primary` y `critical` invierten los colores del sistema (`ButtonText` de fondo) para distinguirse de los demás, y `quiet` recupera el borde.

## Diferencias con las fichas

| Ficha | API entregada | Motivo |
|---|---|---|
| Button `label` | `children` (React) / slot por defecto (Vue) | Idiomático en ambos frameworks |
| Button `emphasis` | `primary | secondary | quiet | critical`, por defecto `secondary` | `primary` debe ser una decisión explícita; `quiet` (sin borde) y `critical` (destructiva) se añadieron después del catálogo |
| Button tamaño, ancho e icono | `size: 'sm' | 'md'`, `block`, `icon` + `iconPosition` (React) / slot `#icon` (Vue) | El icono es decorativo (`aria-hidden`): el nombre sigue siendo el texto |
| IconButton | Componente aparte con `label` obligatorio (va a `aria-label`) | Sin `label` no compila: no puede quedar un botón sin nombre |
| InputText «notifica input» | `onValueChange(value)` en React, `v-model` en Vue | Texto sin transformar en ambos |
| InputText `readOnly` | `readOnly` en React, `readonly` en Vue | Convención de cada framework |
| Block `body` / `footer` | `children` + `footer` (React), slot por defecto + `#footer` (Vue) | Idiomático |
| InputSelect «opción inicial opcional» | Siempre presente (texto configurable con `placeholder`) | Si no existe, un valor `null` mostraría la primera opción y no coincidiría con el valor real |
| RadioButton (API por opción) | Además, `RadioGroup` con `legend`, `name` único automático y `value` | Garantiza grupos independientes; `RadioButton` sigue funcionando suelto |
| Switch `requestChange` | `onRequestChange` (React), `@request-change` (Vue) | El componente nunca cambia solo: el consumidor confirma o restaura |
| CheckBox «change» | `onCheckedChange` (React), `v-model` (Vue) | Desde el estado mixto siempre solicita `true` |
| Badge `text` | `children` / slot | Idiomático |
| Paleta | Nuevo rol `attention` (#7A4A00) | Badge «Sin guardar» lo necesita; no estaba en foundations.md. Contraste verificado |
| Paleta | Escalas `primary`/`secondary`/`neutral` y rol `accent-hover` | White label. Los valores por defecto anclan exactamente los de foundations.md |
| Banner «acción» | `action={ label, run }`; si `run` devuelve una promesa, el botón queda ocupado | Evita reintentos duplicados sin trabajo del consumidor |
| Banner `message` | `ReactNode` en React; en Vue, prop de texto o slot `#message` | Permite dar formato al mensaje sin sacarlo de la región viva |
| Banner «anunciar» | `announce="off" \| "polite" \| "assertive"` | Un error de guardado debe anunciarse; un aviso estático no |
| Snackbar | `SnackbarProvider` + `useSnackbar().notify(texto)` | Anfitrión único: un aviso a la vez y en orden |
| Modal «acciones» | `cancelLabel` y `confirmLabel` obligatorios; foco inicial en la acción segura | Los textos dependen del caso («Seguir editando» / «Descartar») |
| Tooltip | React: envuelve un elemento hijo. Vue: slot con `triggerProps` para `v-bind` | Vue no puede inyectar props en el hijo de un slot de forma fiable |
| Campos con ayuda | `labelAction` (React) / slot `#label-action` (Vue) | El botón de ayuda va junto a la etiqueta, fuera del `<label>` |
| Modo oscuro | Nuevo: roles con `light-dark()`, `data-ds-scheme`, valores de estado oscuros (#F4A3A0, #86CF98, #EDB95E) | foundations.md solo define el tema claro; contrastes verificados en las pruebas |
| Foco | `focus` sale de la escala `secondary` | foundations.md no define «secundario»; hoy es su único uso |

## Hoja de ruta

Componentes y ampliaciones que el catálogo de 13 no cubre. No forman parte de las fases 1–5; las APIs actuales están pensadas para que añadirlos no rompa nada. Criterio para sumar uno: sirve a más de un proyecto, se construye solo con tokens y fundamentos, y tiene ficha de uso antes del código.

### Ampliaciones (todas aditivas)

- InputText: `maxLength` con contador anunciado de forma discreta (no en cada pulsación).
- Modal: cerrar al hacer clic en el fondo (opcional, informa un motivo nuevo `'backdrop'`). Helper opcional `useModal()` / `useConfirm()` sobre el Modal controlado, para pedir una confirmación desde código y recibir el motivo con `await`.
- Banner: `dismissible` con botón de cerrar (mismo patrón de foco que hoy: si el foco estaba dentro, va a `restoreFocusTo`). El cuerpo admite una lista de problemas.

### Componentes nuevos

**Acciones y formularios**
- `LinkButton`: botón con aspecto de enlace (o `emphasis="link"` en Button; decidir al diseñar las variantes).
- `SegmentedControl`: pestañas segmentadas con flechas, sobre Zag (`segmented-control`).
- `InputNumber` e `InputDate`: sobre los nativos, con la misma estructura de campo.
- `CopyField`: valor en `code` con botón «Copiar» y aviso en el Snackbar.
- `FileDrop`: zona para soltar o elegir archivos; la subida queda en la aplicación.

**Contenido y estados**
- `Separator`: CSS sobre `<hr>` (o `role="separator"` si no es un `<hr>`).
- `Loader`: indicador de carga independiente (hoy solo existe el `busy` del Button).
- `EmptyState` y `ErrorState`: el mismo bloque con distinto tono. Evaluar primero si basta con Block + Banner.
- `Chip`.
- `Tile`: tarjeta enlazada (toda la tarjeta es un enlace, con un solo destino accesible).
- `ImagePreview` / `Thumbnail`, y una galería de selección sobre `Modal`.
- `Disclosure`: `<details>` con estilo único.
- `ListRow` / lista reordenable: reordenar también con teclado, no solo arrastrando.
- `Repeater` / `AccordionItem`: elemento que se abre y cierra, con subir, bajar y quitar.
- `HistoryList`: lista de cambios con valor anterior y nuevo. Candidato bajo.

**Paneles**
- `Sheet`: un solo componente de hoja sobre la base de `<dialog>` del Modal, con `placement="bottom"` (BottomSheet en móvil) o `"end"` (Drawer lateral).

**Paquetes opcionales**
- `RichTextEditor` (TipTap): en un paquete aparte (p. ej. `@kevincastle/citadel-rich-text`) para no obligar a instalar TipTap.

### Estructura de página (candidatos para un paquete o sección «layout»)

- `AppShell`, `Sidebar` / `NavGroup` / `NavLink`, `Topbar` con botón de menú en móvil, `PageHeader` + `BackLink`, `Page` (ancho normal y estrecho), `StickyActionBar` (barra de acciones fija en móvil).

### Tokens

- Sombras (`--ds-shadow-*`, con valor por modo); hoy están fijas en Modal, Tooltip y Snackbar.
- Fondo hundido y variantes suaves (`accent-soft`, `attention-soft`, `danger-soft`): hoy salen de mezclas con `color-mix`; decidir si se vuelven roles (`--ds-color-sunken`, `--ds-color-*-soft`) con valor por modo.
- `line-strong`, radio de píldora (`999px`) y escala de tamaños de texto pequeños: añadir los que falten.

## Estado

- [x] Fase 1: workspace, demo, compilación y pruebas reproducibles
- [x] Fase 2: tokens, foco visible, Button, InputText, Block
- [x] Zoom 200 % y 400 % (640 y 320 px) en claro y oscuro, con espaciado de texto aumentado (WCAG 1.4.10 y 1.4.12): sin desbordes ni texto recortado, incluido el modal abierto
- [x] Pruebas en navegador real (Chromium, Firefox y WebKit): foco, capa superior, Tooltip, axe en claro y oscuro, 320 px
- [ ] Colores forzados: cada componente tiene su regla y una prueba en Chromium con la emulación comprueba los límites; falta verlo en Windows con contraste alto
- [x] Fase 3: InputTextArea, InputSelect, CheckBox, RadioButton (+ RadioGroup), Switch, Badge
- [x] Temas: escalas + roles, `@kevincastle/citadel-theme` (API, CLI), temas por sección
- [x] Modo claro y oscuro: automático por sistema, forzado con `data-ds-scheme`, en temas propios y por sección
- [x] Fase 4: Banner, Snackbar, Modal, Tooltip; piloto completo en React y Vue
- [x] Button: énfasis `secondary`, `quiet` y `critical`, tamaño `sm`, `block`, icono; IconButton; Modal `confirmEmphasis`
- [ ] Fase 5: consumo desde un proyecto externo, VoiceOver, publicación
