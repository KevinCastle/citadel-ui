# Fundamentos iniciales

Propuesta visual para una herramienta personal de lectura y edición. La primera versión usa un tema claro y la fuente del sistema. Todas las decisiones se pueden evaluar en el editor de preferencias antes de convertirlas en convenciones permanentes.

| Rol semántico | Valor inicial | Aplicación |
|---|---|---|
| canvas | #F6F5EF | Fondo general, de tono papel |
| surface | #FFFFFF | Campos, bloques y diálogos |
| ink | #232A28 | Texto principal |
| muted | #46544E | Ayuda, etiquetas secundarias |
| accent | #175C50 | Acción principal y selección; texto blanco sobre el relleno |
| focus | #523A91 | Contorno de foco con separación de 2 px |
| line | #69766E | Borde funcional de campos sobre surface |
| danger | #932F33 | Texto de error sobre surface |
| success | #265F36 | Confirmación textual sobre surface |

Publicar valores bajo nombres de rol, por ejemplo --ds-ink. El tema puede cambiar un valor sin modificar el contrato de cada componente. Para una acción destructiva, usar un verbo explícito además del tono.

## Medidas y composición

- Espaciado de partida en px: 4, 8, 12, 16, 24, 32. Usar 8 entre etiqueta y campo, 16 entre campos y 24 entre grupos. Expresar en rem las dimensiones que deban acompañar el tamaño del texto.
- Texto de lectura de 1 rem con interlineado 1,5. Etiquetas de 0,9375 rem y títulos de sección de 1,25 rem. Usar system-ui con fallback sans-serif. Evitar alturas fijas en mensajes y etiquetas.
- Controles principales de al menos 44 px de alto como objetivo del proyecto. Para CheckBox y RadioButton incluir la etiqueta en la superficie pulsable. Radio inicial de 6 px en controles y 12 px en superficies.
- Un único eje de lectura y ancho máximo de 42 rem en el piloto. Probar desde 320 px hasta escritorio. En un diálogo estrecho las acciones pueden apilarse sin alterar su orden de teclado.

## Estados y comprobaciones

Objetivos de contraste del proyecto: 4,5:1 para texto y 3:1 para bordes funcionales e indicador de foco respecto de su entorno. Medir cada combinación realmente usada, incluidos hover, selección y error. El anillo de foco debe distinguirse también sobre el botón de acento. Comprobar con zoom al 200 %, teclado y colores forzados.

La marca de selección, el texto de error y las etiquetas expresan el significado incluso sin color. Si se anima una aparición, usar una transición corta de opacidad de hasta 150 ms. Con prefers-reduced-motion usar cambio inmediato. El movimiento nunca retrasa el foco ni el anuncio.

## Convenciones de implementación

Cada control debe tener un nombre, una sola fuente de valor y un único responsable de confirmar cambios. En el formulario manda el borrador de la página; en el switch manda la preferencia confirmada. Asociar label, ayuda y error mediante IDs únicos por instancia. Separar el idioma de las etiquetas del valor persistido. Registrar el anuncio de lector de pantalla por significado: el orden exacto puede variar según navegador e idioma.
