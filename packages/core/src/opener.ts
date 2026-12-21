// Safari no enfoca los botones al pulsarlos con el puntero: document.activeElement es <body>
// y no dice qué abrió el diálogo. Se recuerda el último elemento enfocable pulsado.

const FOCUSABLE = 'button, a[href], input, select, textarea, summary, [tabindex]';
let lastPressed: HTMLElement | null = null;

// Al cargar el módulo y no al montar el Modal: puede montarse después de la pulsación que lo abre.
if (typeof document !== 'undefined') {
  document.addEventListener(
    'pointerdown',
    (event) => {
      lastPressed = event.target instanceof Element ? event.target.closest<HTMLElement>(FOCUSABLE) : null;
    },
    { capture: true, passive: true },
  );
}

/** Elemento al que devolver el foco: el enfocado o, si no hay ninguno, el último pulsado. */
export function getOpener(): HTMLElement | null {
  const active = document.activeElement;
  if (active instanceof HTMLElement && active !== document.body) return active;
  return lastPressed?.isConnected ? lastPressed : null;
}
