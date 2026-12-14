# RadioButton

Presenta opciones mutuamente excluyentes como un grupo visible.

## Cuándo usarlo

Útil para comparar dos o tres alternativas. La elección forma parte del borrador hasta guardar.

## Anatomía y presentación

Un fieldset con legend común y un control etiquetado por opción. Reservar sitio para textos que pasen a dos líneas.

## Contrato propuesto

Por opción: name, value, label: texto · checked, disabled: boolean. El consumidor mantiene un único valor seleccionado por grupo y escucha change.

## Estados y transiciones

El grupo empieza vacío o con una selección válida. Elegir otra opción desmarca la anterior. Una opción inhabilitada conserva su etiqueta.

## Interacción y accesibilidad

Usar radios nativos con el mismo name dentro del grupo. Mantener el comportamiento nativo de Tab, flechas y Espacio. Asignar un name distinto a cada grupo independiente.

## Ejemplo en el proyecto piloto

«Extensión del resumen» ofrece «Breve» y «Detallada».

## Criterios de aceptación

- [ ] Las flechas permiten cambiar entre opciones habilitadas.
- [ ] Nunca quedan dos opciones marcadas en el mismo grupo.
- [ ] El lector comunica la etiqueta del grupo, la opción y su estado.

[Volver al índice](../README.md)
