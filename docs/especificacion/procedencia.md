# Registro de procedencia

## Punto de partida

El encargo personal aportó los 13 nombres de componentes y su agrupación. Se conservan como términos de catálogo. Para este kit se redactaron los contratos propuestos, los textos, la paleta inicial, el plan y el ejemplo del resumen semanal. El ZIP se preparó fuera de ese repositorio y contiene únicamente archivos Markdown.

## Materiales al implementar

| Elemento | Origen previsto | Qué registrar antes de publicar |
|---|---|---|
| Nombre y marca personal | Por definir por quien crea el DS | Autoría del nombre, logotipo y archivos maestros |
| Tipografía | Familia del sistema instalada en el dispositivo | Pila CSS elegida. Si se distribuye una fuente, identificar archivo y licencia |
| Iconos o ilustraciones | La primera versión se puede construir con texto y controles nativos | Para cada incorporación: autor, URL o archivo fuente, versión, licencia y atribución |
| Dependencias de software | Por elegir en la fase 1 del plan | Paquete, versión, licencia y uso en el producto o solo en desarrollo |
| Capturas de demostración | Generadas desde el piloto personal | Pantalla, versión, autor y fecha |

Mantener este registro junto al código. Añadir una fila real por recurso externo antes de incluirlo en una entrega. CitadelUI se distribuye con licencia MIT ([LICENSE](../../LICENSE)).

## Dependencias registradas (fase 1)

| Paquete | Versión | Licencia | Uso |
|---|---|---|---|
| style-dictionary | ^5.8.0 | Apache-2.0 | Desarrollo: compilación de tokens |
| react, react-dom | >=18 (peer) | MIT | Peer de `@kevincastle/citadel-react` |
| vue | ^3.5 (peer) | MIT | Peer de `@kevincastle/citadel-vue` |
| tsup, vite, @vitejs/plugin-vue, @vitejs/plugin-react, vue-tsc, typescript | ver package.json | MIT / Apache-2.0 | Desarrollo: compilación |
| vitest, jsdom, @testing-library/* | ver package.json | MIT | Desarrollo: pruebas |
| @zag-js/tooltip, @zag-js/react, @zag-js/vue | ^1.49.2 | MIT | Producción: comportamiento del Tooltip (fase 4) |
| @kevincastle/citadel-core | workspace | MIT | Producción: cola del Snackbar y utilidades compartidas |
| @phosphor-icons/core | ^2.1.1 | MIT (© Phosphor Icons, phosphoricons.com) | Desarrollo: iconos internos insertados en `@kevincastle/citadel-css` al compilar: info, warning y warning-circle (relleno), check, minus y x (bold) |
| eslint, @eslint/js, typescript-eslint, eslint-plugin-vue, eslint-plugin-react-hooks, publint, @changesets/cli | ver package.json | MIT | Desarrollo: linter, revisión de paquetes y versiones |
| @playwright/test | ver apps/demo/package.json | Apache-2.0 | Desarrollo: pruebas en navegador |
| @axe-core/playwright | ver apps/demo/package.json | MPL-2.0 | Desarrollo: pruebas de accesibilidad |
