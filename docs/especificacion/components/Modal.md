# Modal

Interrumpe una tarea para resolver una decisión que requiere atención exclusiva.

## Cuándo usarlo

Adecuado para confirmar el descarte de un borrador. Evitarlo para confirmaciones informativas.

## Anatomía y presentación

Título visible, cuerpo, acción segura inicial y acción de confirmación. Mantener las acciones alcanzables en ventanas de poca altura.

## Contrato propuesto

open: boolean · title: texto · body, actions: contenido · initialFocus, returnFocus: referencias opcionales · confirmEmphasis: primary | critical (inicial: primary). Comunica requestClose con motivo cancel | confirm | escape.

## Estados y transiciones

Cerrado → abierto → cerrado. El consumidor decide el resultado. En decisiones destructivas, Escape equivale a cancelar.

## Interacción y accesibilidad

Preferir dialog nativo con showModal(), nombre enlazado al título y fondo inerte. Al abrir, enfocar la acción segura. Al cerrar, volver al disparador o a un destino lógico si desapareció.

## Ejemplo en el proyecto piloto

«¿Descartar los cambios?» ofrece «Seguir editando» y «Descartar». El foco inicial queda en «Seguir editando».

## Criterios de aceptación

- [ ] Al abrir, el lector anuncia el título y el diálogo.
- [ ] Tab y Mayús+Tab mantienen el foco dentro mientras está abierto.
- [ ] Cancelar o pulsar Escape conserva el borrador y devuelve el foco a «Descartar cambios».

[Volver al índice](../README.md)
