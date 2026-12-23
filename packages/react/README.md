# @kevincastle/citadel-react

Componentes React (18 o posterior) de CitadelUI, un sistema de diseño accesible y adaptable a cualquier marca.

```bash
npm install @kevincastle/citadel-react @kevincastle/citadel-css
```

Importa los estilos una sola vez, en la entrada de la aplicación, y pon la clase `ds-root` en `<body>`:

```tsx
import '@kevincastle/citadel-css';
import { Button, SnackbarProvider, useSnackbar } from '@kevincastle/citadel-react';

function Save() {
  const { notify } = useSnackbar();
  return <Button emphasis="primary" onClick={() => notify('Preferencias guardadas')}>Guardar</Button>;
}

export function App() {
  return (
    <SnackbarProvider>
      <Save />
    </SnackbarProvider>
  );
}
```

Incluye Button, IconButton, InputText, InputTextArea, InputSelect, CheckBox, RadioButton, Switch, Block, Badge, Banner, Modal, Snackbar y Tooltip.

## Más información

Documentación, fichas de los componentes y temas: [github.com/KevinCastle/citadel-ui](https://github.com/KevinCastle/citadel-ui#readme). Licencia MIT.
