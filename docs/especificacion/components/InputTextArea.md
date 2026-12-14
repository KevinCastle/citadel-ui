# InputTextArea

Permite redactar un texto de extensión y estructura libres.

## Cuándo usarlo

Adecuado para notas que pueden contener párrafos. La primera versión admite texto plano.

## Anatomía y presentación

Etiqueta, área con un mínimo de tres líneas y ayuda o error. Permitir ampliación vertical cuando el navegador la soporte.

## Contrato propuesto

label, value: texto · rows: entero positivo (inicial: 3) · hint, error: texto opcional · disabled, required: boolean. Notifica input con saltos de línea.

## Estados y transiciones

Vacía, con contenido, enfocada, inválida o deshabilitada. El redimensionamiento no modifica el valor.

## Interacción y accesibilidad

Usar textarea con etiqueta asociada. Enter inserta una línea y Tab avanza. Aplicar el mismo contrato de ayuda y error que en InputText.

## Ejemplo en el proyecto piloto

«Nota para el resumen» admite una lista de ideas separadas por saltos de línea.

## Criterios de aceptación

- [ ] Pegar dos párrafos y guardar conserva los saltos de línea.
- [ ] Enter dentro del área permite seguir escribiendo sin enviar el formulario.
- [ ] Al aumentar el zoom sigue siendo posible leer y corregir todo el texto.

[Volver al índice](../README.md)
