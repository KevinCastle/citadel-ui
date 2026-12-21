---
"@kevincastle/citadel-theme": minor
"@kevincastle/citadel-tokens": minor
"@kevincastle/citadel-css": minor
---

Las secciones con `data-ds-scheme` distinto del de la página cambian de colores también cuando el compilador sustituye `light-dark()` por variables, como Vite 8 con su objetivo por defecto. Ya no hace falta `build.cssTarget`.

- El tema declara el valor de cada rol por modo (`--ds-light-*`, `--ds-dark-*`) y los roles `--ds-color-*` se calculan a partir de ellos en `:root`, `[data-ds-theme]` y `[data-ds-scheme]`.
- **Vuelve a generar los temas** guardados en un archivo con `citadel-theme`: con uno de la versión anterior, una sección con `data-ds-scheme` dentro del tema tomaría los colores por defecto.
- Si sobrescribías un rol a mano (`--ds-color-accent`), sobrescribe `--ds-light-accent` y `--ds-dark-accent`; si no, el cambio no llega a las secciones con `data-ds-scheme`.
- `roleDeclarations()` ya no recibe los roles, solo `{ dark }`; los valores por modo los da la nueva `schemeDeclarations(light, dark)`.
