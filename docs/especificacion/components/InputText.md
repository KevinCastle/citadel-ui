# InputText

Recoge un valor breve que cabe en una línea.

## Cuándo usarlo

Usarlo para un nombre de perfil o una búsqueda. Una nota de varias líneas corresponde a InputTextArea.

## Anatomía y presentación

Etiqueta persistente encima del campo, ayuda opcional y mensaje de error debajo. El placeholder solo ilustra un formato.

## Contrato propuesto

label, value: texto · required, disabled, readOnly: boolean · hint, error: texto opcional. Notifica input con el texto sin transformar.

## Estados y transiciones

Vacío → editado → validado. Tras un envío inválido, mantener el valor y mostrar cómo corregirlo. El consumidor decide cuándo validar.

## Interacción y accesibilidad

Asociar label e input por identificador único. Vincular ayuda y error con aria-describedby. Aplicar aria-invalid cuando haya un error visible.

## Ejemplo en el proyecto piloto

«Nombre del espacio» contiene «Taller de dibujo». Si está vacío al guardar, mostrar «Escribe un nombre para tu espacio».

## Criterios de aceptación

- [ ] Pulsar la etiqueta enfoca el campo correcto aunque haya varias instancias.
- [ ] Un error mantiene el texto introducido y se puede identificar sin depender del color.
- [ ] En modo de solo lectura el valor se puede enfocar y copiar.

[Volver al índice](../README.md)
