import {
  createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode,
} from 'react';
import { createSnackbarQueue, type SnackbarOptions } from '@kevincastle/citadel-core';

export interface SnackbarApi {
  /** Encola un aviso. Los duplicados consecutivos se agrupan. Devuelve su id. */
  notify: (message: string, options?: SnackbarOptions) => number;
  dismiss: (id?: number) => void;
}

const SnackbarContext = createContext<SnackbarApi | null>(null);

export function useSnackbar(): SnackbarApi {
  const api = useContext(SnackbarContext);
  if (!api) throw new Error('useSnackbar() necesita un <SnackbarProvider> por encima.');
  return api;
}

export interface SnackbarProviderProps extends SnackbarOptions {
  children?: ReactNode;
  /** Nombre accesible del botón de cierre. */
  closeLabel?: string;
}

/**
 * Anfitrión único de avisos: una región `role="status"` siempre presente (vacía si no hay aviso),
 * un aviso visible cada vez, pausa con puntero encima o foco dentro. No toma el foco.
 */
export function SnackbarProvider({ children, closeLabel = 'Cerrar aviso', durationMs, dismissible }: SnackbarProviderProps) {
  const [queue] = useState(() => createSnackbarQueue({ durationMs, dismissible }));
  useEffect(() => () => queue.destroy(), [queue]);
  const { current } = useSyncExternalStore(queue.subscribe, queue.getState, queue.getState);
  const api = useMemo<SnackbarApi>(() => ({ notify: queue.notify, dismiss: queue.dismiss }), [queue]);

  const hovered = useRef(false);
  const focused = useRef(false);
  const returnTo = useRef<HTMLElement | null>(null);
  const sync = () => (hovered.current || focused.current ? queue.pause() : queue.resume());

  function close() {
    if (!current) return;
    queue.dismiss(current.id);
    // el botón desaparece: devolvemos el foco a donde estaba antes de entrar al aviso
    focused.current = false;
    sync();
    if (returnTo.current?.isConnected) returnTo.current.focus();
  }

  return (
    <SnackbarContext.Provider value={api}>
      {children}
      <div
        className="ds-snackbar"
        data-open={current ? '' : undefined}
        onPointerEnter={() => { hovered.current = true; sync(); }}
        onPointerLeave={() => { hovered.current = false; sync(); }}
        onFocus={(event) => {
          if (!focused.current) returnTo.current = event.relatedTarget as HTMLElement | null;
          focused.current = true;
          sync();
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) {
            focused.current = false;
            sync();
          }
        }}
      >
        <p className="ds-snackbar__message" role="status">
          {current?.message ?? ''}
        </p>
        {current?.dismissible && (
          <button className="ds-snackbar__close" type="button" aria-label={closeLabel} onClick={close}>
            <span className="ds-snackbar__close-icon" aria-hidden="true" />
          </button>
        )}
      </div>
    </SnackbarContext.Provider>
  );
}
