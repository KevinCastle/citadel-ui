# CheckBox

Representa una elección independiente que puede combinarse con otras.

## Cuándo usarlo

Usarla al seleccionar contenidos para un envío posterior. El estado mixto sirve para un control que resume varias elecciones.

## Anatomía y presentación

Casilla visible, marca o guion y etiqueta pulsable. La marca diferencia los estados incluso en escala de grises.

## Contrato propuesto

label: texto · checked: boolean · mixed, disabled: boolean. Notifica change con el siguiente booleano. En estado mixto, la primera activación solicita true.

## Estados y transiciones

Desmarcada ↔ marcada. Mixta → marcada. El consumidor recalcula mixed cuando cambian los elementos del grupo.

## Interacción y accesibilidad

Usar input type=checkbox, label asociado y propiedad DOM indeterminate para mixed. Tab enfoca la casilla y Espacio cambia el estado.

## Ejemplo en el proyecto piloto

«Incluir tareas terminadas» se guarda junto al resto de preferencias.

## Criterios de aceptación

- [ ] Pulsar la etiqueta y pulsar Espacio producen una transición por activación.
- [ ] El lector distingue nombre, estado marcado y estado mixto.
- [ ] Una casilla deshabilitada conserva el valor y no emite cambios.

[Volver al índice](../README.md)
