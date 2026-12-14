# Button

Ejecuta una acción explícita. El texto dice qué cambiará al activarlo.

## Cuándo usarlo

Reservarlo para acciones como guardar o descartar. Para ir a otra página, usar un enlace.

## Anatomía y presentación

Etiqueta obligatoria, icono decorativo opcional, indicador de progreso opcional y anillo de foco exterior. La acción principal tiene mayor énfasis visual.

Cuatro énfasis: `primary` (relleno de acento, una por pantalla), `secondary` (borde, el resto de acciones), `quiet` (sin borde ni fondo, acciones de baja prioridad) y `critical` (relleno de peligro, acciones destructivas con un verbo explícito). Dos tamaños: `md` (44 px) y `sm` (32 px, para barras y tablas densas). Puede ocupar todo el ancho (`block`), útil en móvil o en formularios estrechos.

## Contrato propuesto

label: texto · emphasis: primary | secondary | quiet | critical (inicial: secondary) · size: sm | md (inicial: md) · block: boolean · icon: elemento decorativo · iconPosition: start | end · type: button | submit (inicial: button) · busy: boolean · disabled: boolean. Comunica activación mediante el evento nativo.

## Estados y transiciones

En reposo admite activación. Mientras guarda, conserva el nombre y la anchura. Bloquea nuevas activaciones hasta recibir éxito o error.

## Interacción y accesibilidad

Usar button nativo. Enter y Espacio activan. Si la operación empieza con foco, conservarlo durante la espera. Para busy, exponer aria-disabled y bloquear también el envío desde el formulario.

## Ejemplo en el proyecto piloto

«Guardar preferencias» envía el formulario. Durante la petición conserva su texto y el formulario comunica el resultado.

## Criterios de aceptación

- [ ] Un botón secundario situado dentro de un formulario no lo envía por accidente.
- [ ] Dos activaciones rápidas mientras hay una petición producen un único guardado.
- [ ] El foco sigue siendo visible al navegar con Tab.
- [ ] Con icono, el nombre accesible es solo el texto.
- [ ] `critical` y `primary` se distinguen del resto también en colores forzados.

[Volver al índice](../README.md)
