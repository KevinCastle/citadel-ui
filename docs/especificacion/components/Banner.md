# Banner

Mantiene visible información que afecta a una sección o al siguiente paso.

## Cuándo usarlo

Adecuado para un error que exige reintento. Para una confirmación breve, usar Snackbar.

## Anatomía y presentación

Título o frase principal, explicación y acción opcional. Reservar el tono más intenso para situaciones que requieren atención.

## Contrato propuesto

message: texto · tone: info | warning | error · action: {label, run} opcional · announce: off | polite | assertive (inicial: off).

## Estados y transiciones

Aparece al detectar la situación y permanece hasta resolverla. Durante un reintento, bloquear envíos duplicados.

## Interacción y accesibilidad

Para mensajes nuevos usar una región viva acorde a la urgencia. Mantener el foco del usuario. Mostrar el contenido que ya estaba al cargar como lectura normal.

## Ejemplo en el proyecto piloto

Si falla el guardado, mostrar «No se guardaron los cambios» con «Reintentar». El borrador sigue disponible.

## Criterios de aceptación

- [ ] El fallo puede comprenderse y resolverse usando teclado.
- [ ] Un nuevo render con el mismo error no repite el anuncio.
- [ ] Al confirmar el reintento se retira el banner y se conserva un destino de foco válido.

[Volver al índice](../README.md)
