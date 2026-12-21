# Snackbar

Confirma brevemente una operación completada sin interrumpir la siguiente tarea.

## Cuándo usarlo

Usarlo para información reciente que permanece verificable en pantalla. Reservar errores persistentes para Banner.

## Anatomía y presentación

Una línea de mensaje que puede envolver y botón de cierre opcional. Un aviso visible cada vez.

## Contrato propuesto

message: texto · durationMs: entero positivo o Infinity, que lo deja fijo hasta cerrarlo (inicial: 6000) · dismissible: boolean. El anfitrión recibe avisos, encola mensajes distintos y agrupa duplicados consecutivos.

## Estados y transiciones

En espera → visible → cerrado. Pausar el plazo con puntero encima o foco dentro. Reanudar con el tiempo restante.

## Interacción y accesibilidad

Mantener una región status con anuncio cortés. El aviso no toma el foco al aparecer. Con un modal abierto, mostrarlo dentro de él para que se vea, se anuncie y se pueda cerrar. Un resultado imprescindible debe quedar también visible en la página.

## Ejemplo en el proyecto piloto

Al guardar, «Preferencias guardadas» aparece mientras el badge pasa a «Guardado».

## Criterios de aceptación

- [ ] El lector anuncia cada confirmación una vez.
- [ ] El foco permanece en el control usado para guardar.
- [ ] El aviso respeta pausa y reanudación y el segundo mensaje espera al primero.

[Volver al índice](../README.md)
