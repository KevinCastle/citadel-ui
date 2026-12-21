/**
 * Mientras está activo, Escape no llega al `<dialog>` que haya detrás: quien lo usa (la ayuda del
 * Tooltip) se cierra primero y el diálogo, con la siguiente pulsación. Devuelve la función de limpieza.
 */
export function keepDialogOnEscape(doc: Document): () => void {
  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && !event.isComposing) event.preventDefault();
  }
  // En window, antes que Zag (que escucha en document): al cerrarse la ayuda se retira este listener.
  const target = doc.defaultView ?? doc;
  target.addEventListener('keydown', onKeyDown as EventListener, true);
  return () => target.removeEventListener('keydown', onKeyDown as EventListener, true);
}
