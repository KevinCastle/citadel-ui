# Tooltip

Añade una explicación breve a un control que ya tiene nombre y función comprensibles.

## Cuándo usarlo

Usarlo para ayuda secundaria. Si la información es necesaria para completar el campo, dejarla visible junto a él.

## Anatomía y presentación

Disparador existente y burbuja de solo texto colocada dentro de los límites visibles. Sin enlaces ni botones dentro.

## Contrato propuesto

text: texto · trigger: referencia al elemento · placement: auto | above | below. Asociar un ID único sin borrar descripciones previas del control.

## Estados y transiciones

Mostrar al recibir foco o hover. Mantener visible al mover el puntero a la burbuja. Escape lo oculta hasta una nueva entrada o foco.

## Interacción y accesibilidad

El disparador conserva el foco. Asociar el texto con aria-describedby y usar role=tooltip. En pantallas táctiles la tarea debe completarse con la información visible.

## Ejemplo en el proyecto piloto

La ayuda de «Día de entrega» aclara que el resumen usa la zona horaria del espacio.

## Criterios de aceptación

- [ ] La explicación se obtiene tanto con teclado como con puntero.
- [ ] Escape cierra y el foco sigue en el disparador.
- [ ] Con el disparador en un borde, el texto se recoloca y sigue legible.

[Volver al índice](../README.md)
