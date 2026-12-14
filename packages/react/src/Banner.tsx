import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { Button } from './Button';
import { cx } from './utils';

export interface BannerAction {
  label: string;
  /** Si devuelve una promesa, el botón queda ocupado hasta que termine: no hay reintentos duplicados. */
  run: () => void | Promise<unknown>;
}

export interface BannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'role'> {
  message: ReactNode;
  tone?: 'info' | 'warning' | 'error';
  action?: BannerAction;
  /**
   * `off` (por defecto): lectura normal, para contenido que ya estaba al cargar.
   * `polite` / `assertive`: el mensaje se anuncia al aparecer, según su urgencia.
   */
  announce?: 'off' | 'polite' | 'assertive';
  /** Si el foco estaba dentro del banner cuando se retira, se mueve aquí (p. ej. al botón de guardar). */
  restoreFocusTo?: () => HTMLElement | null | undefined;
}

export const Banner = forwardRef<HTMLDivElement, BannerProps>(function Banner(
  { message, tone = 'info', action, announce = 'off', restoreFocusTo, className, onFocus, onBlur, ...rest },
  ref,
) {
  const root = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => root.current as HTMLDivElement);

  // Región viva: se monta vacía y el mensaje se inserta después, para que se anuncie.
  // Un nuevo render con el mismo mensaje no cambia el DOM, así que no repite el anuncio.
  const [ready, setReady] = useState(announce === 'off');
  useEffect(() => setReady(true), []);

  const [running, setRunning] = useState(false);
  async function runAction() {
    if (!action || running) return;
    const result = action.run();
    if (result instanceof Promise) {
      setRunning(true);
      try {
        await result;
      } finally {
        if (root.current?.isConnected) setRunning(false);
      }
    }
  }

  // Devolver el foco a un destino válido si el banner se retira con el foco dentro.
  const focusInside = useRef(false);
  const restore = useRef(restoreFocusTo);
  restore.current = restoreFocusTo;
  useEffect(
    () => () => {
      const active = document.activeElement;
      if (focusInside.current && (!active || active === document.body)) restore.current?.()?.focus();
    },
    [],
  );

  const role = announce === 'assertive' ? 'alert' : announce === 'polite' ? 'status' : undefined;

  return (
    <div
      {...rest}
      ref={root}
      className={cx('ds-banner', className)}
      data-tone={tone}
      onFocus={(event) => {
        focusInside.current = true;
        onFocus?.(event);
      }}
      onBlur={(event) => {
        // relatedTarget nulo: el foco se pierde (p. ej. al retirar el banner); se conserva la marca.
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) focusInside.current = false;
        onBlur?.(event);
      }}
    >
      {/* La región viva es solo el mensaje: el texto del botón no se anuncia */}
      <p className="ds-banner__message" role={role}>
        {ready ? message : null}
      </p>
      {action && (
        <div className="ds-banner__action">
          <Button busy={running} onClick={runAction}>
            {action.label}
          </Button>
        </div>
      )}
    </div>
  );
});
