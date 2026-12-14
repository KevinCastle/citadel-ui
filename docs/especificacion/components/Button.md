# Button

Ejecuta una acción explícita. El texto dice qué cambiará al activarlo.

## Cuándo usarlo

Reservarlo para acciones como guardar o descartar. Para ir a otra página, usar un enlace.

## Anatomía y presentación

Etiqueta obligatoria, indicador de progreso opcional y anillo de foco exterior. La acción principal tiene mayor énfasis visual.

## Contrato propuesto

label: texto · emphasis: primary | quiet · type: button | submit (inicial: button) · busy: boolean · disabled: boolean. Comunica activación mediante el evento nativo.

## Estados y transiciones

En reposo admite activación. Mientras guarda, conserva el nombre y la anchura. Bloquea nuevas activaciones hasta recibir éxito o error.

## Interacción y accesibilidad

Usar button nativo. Enter y Espacio activan. Si la operación empieza con foco, conservarlo durante la espera. Para busy, exponer aria-disabled y bloquear también el envío desde el formulario.

## Ejemplo en el proyecto piloto

«Guardar preferencias» envía el formulario. Durante la petición conserva su texto y el formulario comunica el resultado.

## Criterios de aceptación

- [ ] Un botón secundario situado dentro de un formulario no lo envía por accidente.
- [ ] Dos activaciones rápidas mientras hay una petición producen un único guardado.
- [ ] El foco sigue siendo visible al navegar con Tab.

[Volver al índice](../README.md)
