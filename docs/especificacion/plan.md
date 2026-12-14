# Plan de construcción del design system personal

**Objetivo de la primera versión.** Completar el flujo de [preferencias del resumen semanal](ejemplo.md) con los 13 componentes del [catálogo](README.md), una API revisable y una demostración que otra persona pueda ejecutar. El ZIP entrega especificaciones; la implementación comienza en un repositorio personal nuevo.

## 1. Definir plataforma y preparar el proyecto

- [ ] Elegir el framework que ya use la primera aplicación consumidora. Si aún no existe, empezar el prototipo en HTML y CSS y aplazar la elección hasta probarlo. Registrar plataforma, navegadores iniciales, nombre del paquete y objetivo de distribución.
- [ ] Crear un repositorio personal vacío. Proponer carpetas para componentes, tokens CSS, ejemplos y pruebas. Configurar una página de demostración, un comando de pruebas y una compilación reproducible. Elegir un catálogo interactivo solo si reduce trabajo al mantener estados.
- [ ] Revisar el registro de procedencia y decidir cómo se administrarán versiones y licencia.

**Salida comprobable.** Una instalación limpia abre la página de demostración y compila. El archivo de inicio explica cómo repetirlo.

## 2. Validar la base visual con controles reales

- [ ] Implementar los roles de [fundamentos](foundations.md), foco visible, espaciado y tipografía.
- [ ] Construir Button, InputText y Block. Probar una columna de formulario con textos largos antes de fijar tamaños.
- [ ] Medir contraste de los pares usados y documentar los valores definitivos. Ajustar tokens donde fallen.

**Salida comprobable.** El formulario se lee a 320 px y al 200 % de zoom. Tab muestra el foco y pulsar la etiqueta enfoca el campo correspondiente.

## 3. Completar entrada y selección

- [ ] Implementar InputTextArea, InputSelect, CheckBox, RadioButton y Switch. Reutilizar asociaciones entre etiqueta, ayuda y error solo donde el contrato sea el mismo.
- [ ] Añadir Badge para hacer visible la diferencia entre borrador y última copia confirmada.
- [ ] Probar teclado, inicialización externa del valor, cambios por el usuario, estados deshabilitados y dos instancias en la misma pantalla. Cubrir el estado mixto de CheckBox y la independencia de dos grupos de radios.

**Salida comprobable.** Todos los campos se editan con teclado; el switch persiste por separado. Cambiar una opción o marcar una casilla genera exactamente una actualización.

## 4. Incorporar mensajes y diálogos

- [ ] Implementar Banner y Snackbar con un único responsable de anunciar cada resultado.
- [ ] Implementar Modal con foco inicial, contención y retorno. Implementar Tooltip con teclado, puntero y Escape.
- [ ] Conectar estos componentes al piloto y simular éxito, error, reintento y descarte. Ejecutar los criterios de aceptación de las 13 fichas.

**Salida comprobable.** El recorrido de [ejemplo](ejemplo.md) funciona de principio a fin. Tras un error se conserva el borrador y tras cancelar el diálogo se recupera el foco.

## 5. Verificar en consumo real y preparar la entrega

- [ ] Instalar una compilación empaquetada en una aplicación de ejemplo independiente. Verificar importaciones, estilos y nombres públicos.
- [ ] Completar una pasada manual con VoiceOver en Safari. Anotar navegador, lector, fecha y resultado para nombre, rol y estado de la casilla, opciones y switch, título del diálogo y retorno al disparador. Comprobar también que una confirmación se anuncia una vez.
- [ ] Ejecutar pruebas de comportamiento y revisar la demo con puntero, teclado, zoom y movimiento reducido. Registrar los fallos con componente y pasos reproducibles.
- [ ] Actualizar las fichas según la API entregada, completar procedencia y preparar notas de versión. Elegir distribución privada o publicación según la decisión de la fase 1.

**Criterio de cierre.** Un proyecto limpio puede consumir el paquete, el flujo piloto pasa y cada componente cuenta con evidencia de los criterios de su ficha. Registrar expresamente cualquier combinación de navegador y lector aún pendiente.
