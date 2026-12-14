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

Si sobrescribes variables a mano, hazlo en `:root` o en un elemento con `data-ds-theme`: ahí se vuelven a calcular los roles a partir de las escalas. Comprueba el contraste con `createTheme`, porque a mano nadie lo verifica.

`danger`, `success` y `attention` no dependen de la marca: son fijos (uno por modo) para que un error siempre se lea como error.

Demo interactiva: `pnpm dev` → página **Temas**.

## Modo claro y oscuro

Por defecto **sigue al sistema**. Para forzarlo, en la página entera o en cualquier contenedor:

```html
<html data-ds-scheme="dark">            <!-- toda la página oscura -->
<section data-ds-scheme="light">…</section>  <!-- una isla clara dentro -->
```

Cómo funciona: cada rol se declara como `light-dark(claro, oscuro)` y el navegador elige según el `color-scheme` del elemento, que se hereda del contenedor más cercano con `data-ds-scheme` (o del sistema). Por eso el anidado funciona a cualquier profundidad y combina con `data-ds-theme`. `color-scheme` también adapta los controles nativos (menú del select, barras de desplazamiento). Requiere `light-dark()`: Chrome 123, Safari 17.5, Firefox 120 o posteriores.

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
pnpm typecheck
pnpm dev         # demo en http://localhost:5180 (HTML, React y Vue)
```

## Decisiones

- **Comportamiento:** Zag.js solo para Tooltip (posicionamiento, retrasos, Escape, hover y foco). Modal con `<dialog>` nativo: trampa de foco, `inert` del fondo y Escape los da el navegador. Snackbar con cola propia en `@kevincastle/citadel-core`: el toast de Zag anida regiones vivas (riesgo de doble anuncio), no agrupa duplicados y trae textos en inglés; la cola propia son ~100 líneas probadas. Switch nativo (`<input type="checkbox" role="switch">`): el switch de Zag es un checkbox oculto sin `role="switch"`, así que no aportaba nada y el nativo funciona sin JS en Astro.
- **TypeScript 6.0** en vez de 7: `vue-tsc` y `tsup` todavía dependen de la API JS del compilador.
- **Contraste:** `packages/tokens/test` comprueba los objetivos de `foundations.md` con los valores reales; cambiar un color que los incumpla rompe `pnpm test`.
- **Iconos:** Phosphor (MIT). Los internos (tonos del Banner, error de campo, marca del CheckBox, cerrar del Snackbar) se escriben en `src` como `phosphor('nombre', 'grosor')` y `packages/css/build.mjs` los sustituye por el SVG de `@phosphor-icons/core`, así que no hay dependencia en tiempo de ejecución. Los iconos que pase el consumidor (p. ej. el futuro icono del Button) se aceptan como elemento o slot; se recomienda `@phosphor-icons/react` / `@phosphor-icons/vue`. La flecha del select sigue dibujada con degradados para tomar el color del tema.
- **Modo oscuro con `light-dark()`:** una primera versión usaba `@media (prefers-color-scheme)` y selectores por `data-ds-scheme`, pero con selectores no se puede hacer que gane el ancestro más cercano: una isla oscura con tema propio dentro de una página forzada en claro salía clara. `light-dark()` lo resuelve el navegador por herencia de `color-scheme`.
- **Marca del CheckBox:** la dibuja la etiqueta (`.ds-choice::before`, máscara de Phosphor) para usar `on-accent`, que cambia de blanco a oscuro según el modo; un SVG incrustado no puede usar variables CSS. Por eso el checkbox debe ir dentro de `.ds-choice` y ser su primer hijo.
- **Mensajes:** Banner es contenido en la página (no toma el foco; `announce` decide si es región viva y la región es solo el mensaje, no el botón). Snackbar es un anfitrión único con una región `status` siempre montada; un aviso a la vez, pausa con puntero o foco, no toma el foco.
- **Modal:** controlado (`open` + `onRequestClose(reason)` / `@request-close`). El modal solo informa `cancel`, `confirm` o `escape`; el consumidor decide. Al cerrar, el foco vuelve al disparador; si ya no existe o quedó deshabilitado, a `returnFocus`.
- **Foco:** siempre `outline` con `outline-offset`, nunca sobre `accent` (1.13:1).

## Diferencias con las fichas

| Ficha | API entregada | Motivo |
|---|---|---|
| Button `label` | `children` (React) / slot por defecto (Vue) | Idiomático en ambos frameworks |
| Button `emphasis` | Por defecto `quiet` | `primary` debe ser una decisión explícita |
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
| Banner «anunciar» | `announce="off" \| "polite" \| "assertive"` | Un error de guardado debe anunciarse; un aviso estático no |
| Snackbar | `SnackbarProvider` + `useSnackbar().notify(texto)` | Anfitrión único: un aviso a la vez y en orden |
| Modal «acciones» | `cancelLabel` y `confirmLabel` obligatorios; foco inicial en la acción segura | Los textos dependen del caso («Seguir editando» / «Descartar») |
| Tooltip | React: envuelve un elemento hijo. Vue: slot con `triggerProps` para `v-bind` | Vue no puede inyectar props en el hijo de un slot de forma fiable |
| Campos con ayuda | `labelAction` (React) / slot `#label-action` (Vue) | El botón de ayuda va junto a la etiqueta, fuera del `<label>` |
| Modo oscuro | Nuevo: roles con `light-dark()`, `data-ds-scheme`, valores de estado oscuros (#F4A3A0, #86CF98, #EDB95E) | foundations.md solo define el tema claro; contrastes verificados en las pruebas |
| Foco | `focus` sale de la escala `secondary` | foundations.md no define «secundario»; hoy es su único uso |

## Hoja de ruta: reemplazar los componentes del email studio y de Atril

Componentes que usan el email studio y el panel admin de Atril (`atril-cms`) y que el catálogo de 13 no cubre. No forman parte de las fases 1–5; las APIs actuales están pensadas para que añadirlos no rompa nada.

### Email studio

**Nuevos**
- `SegmentedControl`: pestañas segmentadas con flechas, sobre Zag (`segmented-control`).
- `BottomSheet`: panel inferior para móvil. Reutiliza la base de `<dialog>` del Modal.
- `Separator`: CSS sobre `<hr>` (o `role="separator"` si no es un `<hr>`).
- `Loader`: indicador de carga independiente (hoy solo existe el `busy` del Button).
- `ErrorState`: bloque de error. Evaluar primero si basta con Block + Banner.

**Ampliaciones** (todas aditivas)
- Button: `emphasis` pasa a `primary | secondary | quiet | critical` (el `clear` del email studio corresponde a `quiet`, sin alias nuevo); `size: 'sm' | 'md'` (por defecto `md`); icono por prop o slot `#icon`, con el texto siempre presente o `aria-label` obligatorio si solo hay icono. `busy` y `disabled` ya existen.
- InputText: `maxLength` con contador anunciado de forma discreta (no en cada pulsación).
- Modal: cerrar al hacer clic en el fondo (opcional, informa un motivo nuevo `'backdrop'`) y `confirmEmphasis: 'critical'` cuando exista la variante.
- Banner: `dismissible` con botón de cerrar (mismo patrón de foco que hoy: si el foco estaba dentro, va a `restoreFocusTo`).

- Tokens: sombras como tokens (`--ds-shadow-*`, con valor por modo); hoy están fijas en Modal, Tooltip y Snackbar.
- Modal: helper opcional `useModal()` / `useConfirm()` sobre el Modal controlado, para abrir un diálogo de confirmación desde código y recibir el motivo con `await`.

Ya cubiertos: InputSelect, Tooltip, Snackbar.

**Migración desde `src/ui/` del email studio** (componentes `Ui*`, que a su vez reemplazaron a los de Yoko)

| Email studio | CitadelUI | Nota |
|---|---|---|
| `UiButton` (`primary`, `secondary`, `clear`, `critical`; `sm`/`md`; icono; carga) | `Button` | `clear` → `quiet`; carga → `busy`. `secondary`, `critical`, `size` e icono: en la hoja de ruta |
| `UiInputText` (etiqueta, error, límite) | `InputText` | `v-model` y `error` ya existen; falta `maxLength` con contador |
| `UiInputSelect` (`{label, value}`) | `InputSelect` | Misma forma de opciones |
| `UiSegmentedControl` | `SegmentedControl` | Nuevo, sobre Zag |
| `UiModal` (focus trap, Escape, clic fuera, acción `primary`/`critical`) | `Modal` | Trampa de foco y Escape ya los da `<dialog>`; faltan clic fuera y `critical` |
| `useModal` | `Modal` controlado (`open` + `@request-close`) | Si hace falta la forma imperativa: `useModal()` de la hoja de ruta |
| `UiBottomSheet` | `BottomSheet` | Nuevo |
| `UiTooltip` (hover y foco) | `Tooltip` | Cubierto |
| `UiSeparator` | `Separator` | Nuevo (CSS) |
| `UiLoader` | `Loader` | Nuevo |
| `UiErrorState` | `ErrorState` | Nuevo (o Block + Banner) |
| `UiBanner` (tipo, cerrar opcional) | `Banner` | Tipo → `tone`; falta `dismissible` |
| `UiSnackbar` + store Pinia `useSnackbarStore().addSnackbar` | `SnackbarProvider` + `useSnackbar().notify` | Sin Pinia: la cola vive en `@kevincastle/citadel-core`. Si la app ya llama al store desde fuera de componentes, el store puede delegar en `notify` |
| `src/ui/theme.css` (tema oscuro: colores, tipografía, espaciado, sombras) | `@kevincastle/citadel-tokens` + tema propio con `citadel-theme` | Para una app solo oscura: `data-ds-scheme="dark"` en `<html>`. Tipografía y espaciado: mapear a los tokens existentes; sombras: pendiente de tokens |

### Atril (panel admin, Vue 3)

Hoy casi toda su UI son clases de `styles.css` repetidas en las vistas; solo hay 6 componentes `.vue`. Queda en el proyecto lo que es lógica del CMS: `FieldInput`, `EntryEditor`, las vistas, `api.ts`, `upload.ts`, `diff.ts`, `store.ts`, `StatusBadge` (como envoltura de `Badge`) y la marca (`BrandMark`).

**Ya cubierto, o cubierto por la hoja de ruta del email studio**

| Atril | CitadelUI |
|---|---|
| `.btn` `primary` / `ghost` / `danger`, `small`, `disabled` | `Button` `primary` / `quiet` / `critical`, `size="sm"`, `disabled` |
| `.field`, `.label-row`, `.req`, `.help`, `.error` | Estructura de campo de `InputText`, `InputTextArea`, `InputSelect` (+ `labelAction`) |
| `input`, `textarea`, `select` | `InputText`, `InputTextArea`, `InputSelect` |
| `.switch` | `Switch` |
| `.counter`, `.over` | `InputText` con `maxLength` y contador (hoja de ruta) |
| `.badge` | `Badge` |
| `.card`, `.card-title` | `Block` |
| `.toasts`, `.toast.error` | `SnackbarProvider` + `useSnackbar` |
| `.notice`, `.error-box`, `.problems` | `Banner` (el cuerpo admite una lista de problemas) |
| `.dot-unsaved` | `Badge tone="attention"` («Sin guardar») |
| `.loading` | `Loader` (hoja de ruta) |
| `confirm()` del navegador | `Modal` + `useConfirm()` (hoja de ruta) |
| `.modal` (sin trampa de foco ni Escape) | `Modal` |
| `.lang-switch` | `SegmentedControl` (hoja de ruta) |
| `.empty` | `EmptyState`, junto con `ErrorState` (mismo bloque, distinto tono) |

**Nuevo por Atril**
- Button: `block` (ancho completo).
- `IconButton`: botón solo icono con `aria-label` obligatorio y tamaño táctil mínimo (Phosphor como icono).
- `LinkButton`: botón con aspecto de enlace (o `emphasis="link"` en Button; decidir al diseñar las variantes).
- `InputNumber` e `InputDate`: sobre los nativos, con la misma estructura de campo.
- `CopyField`: valor en `code` con botón «Copiar» y aviso en el Snackbar.
- `FileDrop` (`.drop`): zona para soltar o elegir archivos; la subida queda en el proyecto.
- `ImagePreview` / `Thumbnail`, y la galería de selección (sobre `Modal`).
- `Chip` (`.lang-chip`).
- `Tile`: tarjeta enlazada (toda la tarjeta es un enlace, con un solo destino accesible).
- `ListRow` / lista reordenable (`.rows`, `.handle`): reordenar también con teclado, no solo arrastrando.
- `Repeater` / `AccordionItem` (sale de `ListInput`): elemento que se abre y cierra, con subir, bajar y quitar.
- `Disclosure`: `<details>` con estilo único (hoy hay tres estilos para lo mismo).
- `Drawer` (`.drawer`): panel lateral. Comparte la base de `<dialog>` con `BottomSheet`: un solo componente de hoja con `placement="bottom" | "end"`.
- `HistoryList` (`.history`, `.changes`): lista de cambios con valor anterior y nuevo. Candidato bajo; puede quedarse en Atril.
- `RichTextEditor` (TipTap): en un paquete aparte y opcional (p. ej. `@kevincastle/citadel-rich-text`) para no obligar a instalar TipTap.

**Estructura de página (candidatos para un paquete o sección «layout»)**
- `AppShell`, `Sidebar` / `NavGroup` / `NavLink`, `Topbar` con botón de menú en móvil, `PageHeader` + `BackLink`, `Page` (ancho normal y estrecho), `StickyActionBar` (barra de acciones fija en móvil).

**Tokens que pide Atril**
- Fondo hundido (`#fbfaf8`) y variantes suaves (`accent-soft`, `warn-soft`, `danger-soft`): hoy salen de mezclas con `color-mix`; decidir si se vuelven roles (`--ds-color-sunken`, `--ds-color-*-soft`) con valor por modo.
- `line-strong`, radio de píldora (`999px`) y escala de tamaños de texto (0.75–0.95rem) y espaciados repetidos: mapear a los tokens existentes y añadir los que falten.
- Sombra y fondo del modal: ya en la hoja de ruta como `--ds-shadow-*`.

**Orden sugerido por esa sesión para migrar Atril:** tokens → Button, IconButton y campos → Block (Card), Badge y Banner (Alert) → Modal, Drawer y Snackbar (además corrigen la accesibilidad: hoy no atrapan el foco ni cierran con Escape) → SegmentedControl, ListRow y el resto.

## Estado

- [x] Fase 1: workspace, demo, compilación y pruebas reproducibles
- [x] Fase 2: tokens, foco visible, Button, InputText, Block
- [x] Zoom 200 % y 400 % (640 y 320 px) en claro y oscuro, con espaciado de texto aumentado (WCAG 1.4.10 y 1.4.12): sin desbordes ni texto recortado, incluido el modal abierto
- [ ] Colores forzados: revisión estática hecha (cada componente tiene su regla); falta probarlo de verdad en Windows con contraste alto o en Chrome DevTools → Rendering → «Emulate forced-colors»
- [x] Fase 3: InputTextArea, InputSelect, CheckBox, RadioButton (+ RadioGroup), Switch, Badge
- [x] Temas: escalas + roles, `@kevincastle/citadel-theme` (API, CLI), temas por sección
- [x] Modo claro y oscuro: automático por sistema, forzado con `data-ds-scheme`, en temas propios y por sección
- [x] Fase 4: Banner, Snackbar, Modal, Tooltip; piloto completo en React y Vue
- [ ] Fase 5: consumo desde un proyecto externo, VoiceOver, publicación
