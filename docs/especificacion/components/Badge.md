# Badge

Muestra un estado breve junto al elemento que describe.

## Cuándo usarlo

Útil para indicar que existen cambios locales. El texto debe ser comprensible fuera de su color.

## Anatomía y presentación

Texto corto dentro de una forma compacta. Permitir que crezca con el tamaño del texto del usuario.

## Contrato propuesto

text: texto obligatorio · tone: neutral | positive | attention. Presentación informativa sin eventos.

## Estados y transiciones

El consumidor actualiza texto y tono juntos al cambiar el estado. Un badge por sí solo no genera avisos en vivo.

## Interacción y accesibilidad

Usar texto normal. Mantener contraste legible y evitar tabindex. Si un cambio necesita anunciarse, coordinar un único aviso en la pantalla.

## Ejemplo en el proyecto piloto

Junto al título, «Sin guardar» pasa a «Guardado» cuando el servidor confirma.

## Criterios de aceptación

- [ ] El estado se entiende al quitar el color.
- [ ] Con zoom al 200 % el texto permanece completo.
- [ ] Guardar produce un solo anuncio del resultado entre badge y snackbar.

[Volver al índice](../README.md)
