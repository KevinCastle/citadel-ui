// El fondo de un <dialog> abierto con showModal() queda tapado e inerte, sin importar el z-index.
// Un aviso solo se ve, se anuncia y se puede cerrar si está dentro del modal abierto.

function isOpenModal(dialog: HTMLDialogElement): boolean {
  try {
    return dialog.matches(':modal');
  } catch {
    return dialog.open; // navegadores sin :modal
  }
}

/**
 * Mantiene `host` dentro del último modal abierto (de CitadelUI o cualquier otro `<dialog>`)
 * y lo devuelve a `home` cuando no queda ninguno. Devuelve la función de limpieza.
 */
export function followTopModal(host: HTMLElement, home: HTMLElement): () => void {
  const doc = home.ownerDocument;
  let stack: HTMLDialogElement[] = []; // en orden de apertura

  function place() {
    const open = [...doc.querySelectorAll<HTMLDialogElement>('dialog[open]')].filter(isOpenModal);
    stack = [...stack.filter((d) => open.includes(d)), ...open.filter((d) => !stack.includes(d))];
    const target = stack[stack.length - 1] ?? home;
    if (host.parentNode !== target) target.append(host);
  }

  const observer = new MutationObserver((records) => {
    const dialogChanged = records.some((r) => r.type === 'attributes' && r.target.nodeName === 'DIALOG');
    // !isConnected: se desmontó el modal que contenía el aviso
    if (dialogChanged || !host.isConnected) place();
  });
  observer.observe(doc, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
  place();

  return () => {
    observer.disconnect();
    if (host.parentNode !== home) home.append(host);
  };
}
