# Block

Agrupa contenido relacionado en una superficie con jerarquía clara.

## Cuándo usarlo

Usarlo para dividir ajustes por temas. Los controles internos conservan su propia interacción.

## Anatomía y presentación

Encabezado opcional, cuerpo y pie opcional. Una columna en anchos pequeños. La altura se adapta al contenido.

## Contrato propuesto

title: texto opcional · headingLevel: nivel según la página · body: contenido · footer: contenido opcional. El contenedor no emite acciones.

## Estados y transiciones

La superficie permanece estable cuando el cuerpo cambia de tamaño o aparecen errores. No requiere estados de selección.

## Interacción y accesibilidad

Con título puede ser section etiquetada por su encabezado. Usar div si solo agrupa visualmente. El contenedor no introduce una parada de Tab.

## Ejemplo en el proyecto piloto

«Contenido del resumen» reúne formato, día y tareas terminadas.

## Criterios de aceptación

- [ ] Tab llega directamente al primer control interior.
- [ ] El encabezado sigue el nivel de la página que contiene el bloque.
- [ ] A 320 px de ancho las etiquetas largas se ajustan sin cortar acciones.

[Volver al índice](../README.md)
