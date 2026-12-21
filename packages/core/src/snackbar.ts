// Cola de avisos del Snackbar (ficha Snackbar):
// - un aviso visible cada vez; los siguientes esperan su turno;
// - duplicados consecutivos se agrupan (reinician el plazo en vez de repetirse);
// - el plazo se pausa (puntero encima o foco dentro) y se reanuda con el tiempo restante.

export interface SnackbarOptions {
  /** Milisegundos visibles. Por defecto 6000. `Infinity`: permanece hasta cerrarlo. */
  durationMs?: number;
  /** Muestra un botón para cerrar. Por defecto true. */
  dismissible?: boolean;
}

export interface Notice extends Required<SnackbarOptions> {
  id: number;
  message: string;
}

export interface SnackbarState {
  current: Notice | null;
  queued: number;
}

export interface SnackbarQueue {
  notify(message: string, options?: SnackbarOptions): number;
  dismiss(id?: number): void;
  pause(): void;
  resume(): void;
  getState(): SnackbarState;
  subscribe(listener: (state: SnackbarState) => void): () => void;
  destroy(): void;
}

export const DEFAULT_SNACKBAR_DURATION = 6000;

/** Máximo de setTimeout: con un valor mayor se dispara al instante. */
const MAX_TIMEOUT = 2 ** 31 - 1;

export function createSnackbarQueue(defaults: SnackbarOptions = {}): SnackbarQueue {
  const base = { durationMs: defaults.durationMs ?? DEFAULT_SNACKBAR_DURATION, dismissible: defaults.dismissible ?? true };
  const queue: Notice[] = [];
  const listeners = new Set<(state: SnackbarState) => void>();
  let current: Notice | null = null;
  let nextId = 1;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let remaining = 0;
  let startedAt = 0;
  let paused = false;
  let state: SnackbarState = { current: null, queued: 0 };

  function emit() {
    state = { current, queued: queue.length };
    listeners.forEach((listener) => listener(state));
  }

  function clearTimer() {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  }

  function startTimer() {
    clearTimer();
    if (!current || paused || remaining === Infinity) return;
    startedAt = Date.now();
    const id = current.id;
    timer = setTimeout(() => dismiss(id), Math.min(remaining, MAX_TIMEOUT));
  }

  function showNext() {
    current = queue.shift() ?? null;
    remaining = current?.durationMs ?? 0;
    startTimer();
    emit();
  }

  function notify(message: string, options: SnackbarOptions = {}): number {
    // `??` y no spread: una opción presente pero undefined no debe pisar el valor por defecto
    const notice: Notice = {
      id: nextId++,
      message,
      durationMs: options.durationMs ?? base.durationMs,
      dismissible: options.dismissible ?? base.dismissible,
    };
    const last = queue[queue.length - 1] ?? current;
    if (last && last.message === message) {
      // duplicado consecutivo: no se repite; si es el visible, reinicia su plazo
      if (last === current) {
        remaining = current.durationMs;
        startTimer();
      }
      return last.id;
    }
    queue.push(notice);
    if (!current) showNext();
    else emit();
    return notice.id;
  }

  function dismiss(id?: number) {
    if (id !== undefined && current?.id !== id) {
      const index = queue.findIndex((n) => n.id === id);
      if (index >= 0) {
        queue.splice(index, 1);
        emit();
      }
      return;
    }
    if (!current) return;
    clearTimer();
    showNext();
  }

  function pause() {
    if (paused) return;
    paused = true;
    if (timer !== undefined) {
      remaining = Math.max(0, remaining - (Date.now() - startedAt));
      clearTimer();
    }
  }

  function resume() {
    if (!paused) return;
    paused = false;
    startTimer();
  }

  return {
    notify,
    dismiss,
    pause,
    resume,
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    destroy() {
      clearTimer();
      listeners.clear();
      queue.length = 0;
      current = null;
    },
  };
}
