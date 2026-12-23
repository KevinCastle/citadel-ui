# @kevincastle/citadel-css

Estilos de CitadelUI. Sirven para React y Vue, y también para HTML o Astro sin JavaScript.

```bash
npm install @kevincastle/citadel-css
```

```css
@import '@kevincastle/citadel-css';
```

```html
<body class="ds-root">
  <button class="ds-button" data-emphasis="primary" type="button">Guardar</button>
</body>
```

Para cargar solo lo que usas:

```css
@import '@kevincastle/citadel-css/tokens.css';
@import '@kevincastle/citadel-css/base.css';
@import '@kevincastle/citadel-css/components/button.css';
```

Los estilos van en capas (`@layer ds.*`): cualquier regla tuya sin capa gana sin `!important`. El modo claro u oscuro sigue al sistema, o se fuerza con `data-ds-scheme="light|dark"` en cualquier contenedor. Requiere Chrome 123, Safari 17.5 o Firefox 120.

Incluye iconos de Phosphor: ver `THIRD-PARTY-NOTICES.md`.

## Más información

Documentación, fichas de los componentes y temas: [github.com/KevinCastle/citadel-ui](https://github.com/KevinCastle/citadel-ui#readme). Licencia MIT.
