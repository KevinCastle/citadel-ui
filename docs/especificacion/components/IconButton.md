# IconButton

Ejecuta una acción explícita con un icono en lugar de texto visible.

## Cuándo usarlo

Para acciones repetidas y reconocibles en espacios reducidos: editar, copiar o borrar una fila, cerrar un panel. Si la acción no se entiende solo con el icono o aparece una única vez, usar Button con texto.

## Anatomía y presentación

Icono decorativo centrado en un cuadrado del mismo alto que Button de su tamaño (44 o 32 px). Por defecto sin borde (`quiet`); admite los mismos énfasis que Button. Conviene acompañarlo de un Tooltip con el mismo texto que su nombre.

## Contrato propuesto

label: texto (obligatorio, nombre accesible) · icon: elemento decorativo · emphasis: primary | secondary | quiet | critical (inicial: quiet) · size: sm | md · type: button | submit (inicial: button) · busy, disabled: boolean. Comunica activación mediante el evento nativo.

## Estados y transiciones

Igual que Button: en reposo admite activación; ocupado conserva el nombre y bloquea nuevas activaciones hasta recibir éxito o error.

## Interacción y accesibilidad

Usar button nativo con `aria-label` igual a `label`; el icono lleva `aria-hidden`. Enter y Espacio activan. El nombre describe la acción y su objeto si hay varios iguales («Borrar fila 3»), no el dibujo («Papelera»). El tamaño mínimo es 32 px, por encima de los 24 px de WCAG 2.5.8.

## Ejemplo de uso

En una lista de entradas, cada fila ofrece «Editar» y «Borrar» como IconButton pequeños, cada uno con su Tooltip.

## Criterios de aceptación

- [ ] El lector de pantalla anuncia el nombre y el rol botón, nunca un nombre vacío.
- [ ] El objetivo táctil mide al menos 32 × 32 px.
- [ ] El foco es visible al navegar con Tab, también en `quiet`.
- [ ] En colores forzados el límite del botón sigue visible.

[Volver al índice](../README.md)
