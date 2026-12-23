# @kevincastle/citadel-theme

Genera temas para CitadelUI desde los colores de tu marca, con el contraste comprobado en los modos claro y oscuro.

```bash
npx @kevincastle/citadel-theme --primary "#0057B8" --secondary "#E4002B" --out src/tema.css
```

```css
@import '@kevincastle/citadel-css';
@import './tema.css';
```

También desde código, en el navegador o en Node:

```ts
import { createTheme } from '@kevincastle/citadel-theme';

const theme = createTheme({ primary: '#0057B8', secondary: '#E4002B' });
theme.css; // variables CSS del tema
theme.ok;  // true si todos los contrastes cumplen
```

Si tu color no se lee bien, el tema usa el paso más cercano de su escala que sí cumple.

## Más información

Documentación, fichas de los componentes y temas: [github.com/KevinCastle/citadel-ui](https://github.com/KevinCastle/citadel-ui#readme). Licencia MIT.
