# InputSelect

Elige un valor de un catálogo corto y cerrado.

## Cuándo usarlo

Preferirlo cuando las opciones ocupan demasiado espacio como radios y solo se elige una. La búsqueda queda fuera de la primera versión.

## Anatomía y presentación

Etiqueta, select nativo, opción inicial opcional y ayuda o error vinculados. Cada opción tiene clave estable y texto legible.

## Contrato propuesto

label: texto · options: lista de {value, label, disabled?} · value: clave o null · required, disabled: boolean · error: texto opcional. Notifica change con la clave.

## Estados y transiciones

Sin selección, seleccionado, inválido y deshabilitado. Si desaparece el valor seleccionado, el consumidor vuelve a null y solicita nueva elección.

## Interacción y accesibilidad

Conservar el selector del navegador y su navegación por teclado. No interceptar flechas ni Escape. La opción inicial representa null y no satisface required.

## Ejemplo en el proyecto piloto

«Día de entrega» ofrece los siete días. Se guarda la clave «fri» aunque la interfaz muestre «Viernes».

## Criterios de aceptación

- [ ] Seleccionar Viernes emite la clave correspondiente una sola vez.
- [ ] Se puede abrir y elegir con teclado y con el selector móvil del sistema.
- [ ] Un valor inicial vacío no supera la validación obligatoria.

[Volver al índice](../README.md)
