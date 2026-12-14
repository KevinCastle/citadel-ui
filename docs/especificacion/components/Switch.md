# Switch

Activa o desactiva una preferencia cuyo efecto es inmediato.

## Cuándo usarlo

Usarlo para un cambio aplicable en el momento. Para elecciones pendientes de enviar, usar CheckBox.

## Anatomía y presentación

Etiqueta estable y pista con indicador en dos posiciones. La posición expresa el estado además del color.

## Contrato propuesto

label: texto · on, disabled, pending: boolean. Notifica requestChange con el valor solicitado. El consumidor confirma el valor o restaura el anterior si falla.

## Estados y transiciones

Apagado ↔ encendido. Durante una actualización pendiente se bloquean solicitudes repetidas. Ante error, restaurar el estado confirmado y explicarlo.

## Interacción y accesibilidad

Exponer rol switch, nombre estable y aria-checked. Usar un único mecanismo de activación con Espacio. Mantener el foco mientras se confirma la solicitud.

## Ejemplo en el proyecto piloto

«Vista previa en vivo» enciende la vista previa al instante. Se mantiene fuera del formulario de guardado.

## Criterios de aceptación

- [ ] El lector distingue encendido y apagado con la misma etiqueta.
- [ ] Un fallo de persistencia restaura el valor anterior e informa del error.
- [ ] Una activación por teclado produce una sola solicitud.

[Volver al índice](../README.md)
