# Preferencias del resumen semanal

Una persona configura qué recibirá los viernes. Puede revisar un borrador, probar una vista previa y decidir si guarda. Este flujo ejercita los trece componentes con una sola tarea.

## Recorrido

1. **Entrar.** En el título se muestra un Badge «Guardado». Un Block «Contenido del resumen» contiene InputText «Nombre del espacio», InputTextArea «Nota para el resumen», InputSelect «Día de entrega», un grupo RadioButton «Extensión del resumen» y CheckBox «Incluir tareas terminadas». Un botón de ayuda junto al selector muestra el Tooltip sobre la zona horaria. El texto necesario para elegir el día está siempre visible.
2. **Editar.** Tras cambiar un campo, el Badge indica «Sin guardar». Fuera del formulario, el Switch «Vista previa en vivo» aplica el cambio inmediatamente. Su valor se guarda por separado y sobrevive a descartar un borrador.
3. **Guardar.** Button «Guardar preferencias» valida los campos. Si falta el nombre, muestra el error en InputText y lo enfoca. Si el contenido es válido, inicia un solo envío. Cuando el servidor confirma, actualiza la copia guardada y el Badge. Snackbar anuncia «Preferencias guardadas».
4. **Recuperar un fallo.** Si el envío falla, el borrador permanece intacto. Banner explica «No se guardaron los cambios» y ofrece «Reintentar». Si el reintento funciona, retirar el Banner, llevar el foco al botón de guardado si estaba en «Reintentar» y anunciar la confirmación una vez.
5. **Descartar.** Button «Descartar cambios» abre Modal con «Seguir editando» enfocada. Cancelar mantiene la edición. Confirmar repone los valores de la última copia guardada. Mantener el disparador montado para devolverle el foco; si se retira tras descartar, dirigirlo al primer campo.

## Datos del piloto

| Campo | Valor inicial de muestra | Propietario |
|---|---|---|
| Nombre y nota | Taller de dibujo / cadena vacía | Borrador del formulario |
| Día, extensión, tareas terminadas | fri / brief / false | Borrador del formulario |
| Vista previa en vivo | false | Preferencia inmediata independiente |
| Última copia confirmada | Valores iniciales del formulario | Página |

## Prueba de principio a fin

Partir de los datos de muestra. Cambiar el día a lunes y activar la vista previa. Simular un fallo de guardado, recuperar la conexión y reintentar. Verificar que se persiste lunes una sola vez y que se anuncia el resultado. Editar luego la nota, abrir el modal, cancelar con Escape y comprobar el foco. Reabrir, descartar y comprobar que la nota recupera su valor y que la vista previa sigue encendida.
