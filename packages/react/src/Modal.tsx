import { useId, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import { getOpener } from '@kevincastle/citadel-core';
import { Button } from './Button';
import { cx } from './utils';

export type ModalCloseReason = 'cancel' | 'confirm' | 'escape';

export interface ModalProps {
  open: boolean;
  title: ReactNode;
  /** Cuerpo del diálogo. */
  children?: ReactNode;
  /** Acción segura (recibe el foco al abrir por defecto). */
  cancelLabel: string;
  /** Acción de confirmación. Usa un verbo explícito («Descartar»). */
  confirmLabel: string;
  /** `critical` para una confirmación destructiva («Borrar», «Descartar»). Por defecto `primary`. */
  confirmEmphasis?: 'primary' | 'critical';
  /** El consumidor decide: el modal solo informa el motivo. Escape equivale a cancelar. */
  onRequestClose: (reason: ModalCloseReason) => void;
  /** Qué enfocar al abrir. Por defecto, la acción segura. */
  initialFocus?: 'cancel' | 'confirm' | RefObject<HTMLElement | null>;
  /** Destino del foco al cerrar si el disparador ya no está o no puede recibirlo (p. ej. quedó deshabilitado). */
  returnFocus?: () => HTMLElement | null | undefined;
  /** Sustituye las dos acciones por defecto. */
  actions?: ReactNode;
  className?: string;
}

function focusIfPossible(el: HTMLElement | null | undefined): boolean {
  if (!el?.isConnected) return false;
  el.focus();
  return document.activeElement === el;
}

/** Diálogo modal sobre `<dialog>` nativo con showModal(): fondo inerte y capa superior del navegador. */
export function Modal({
  open, title, children, cancelLabel, confirmLabel, confirmEmphasis = 'primary', onRequestClose, initialFocus = 'cancel', returnFocus, actions, className,
}: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleId = `ds-modal-${useId()}`;
  const bodyId = `${titleId}-body`;

  // Últimos valores sin volver a registrar listeners
  const latest = useRef({ open, onRequestClose, returnFocus });
  latest.current = { open, onRequestClose, returnFocus };

  useLayoutEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      // Si se reabre con el foco ya dentro (StrictMode), se conserva el disparador original.
      if (!el.contains(document.activeElement)) opener.current = getOpener();
      el.showModal();
      const target =
        initialFocus === 'confirm' ? confirmRef.current
        : initialFocus === 'cancel' ? cancelRef.current
        : initialFocus.current;
      target?.focus();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open, initialFocus]);

  // Layout: al desmontar, la limpieza corre con el diálogo todavía en el documento.
  useLayoutEffect(() => {
    const el = dialog.current;
    if (!el) return;
    function restoreFocus() {
      // Tras el siguiente render del consumidor: el disparador si puede recibir el foco
      // (sigue montado y no está deshabilitado); si no, returnFocus.
      setTimeout(() => {
        if (el?.isConnected && el.open) return; // se volvió a abrir
        if (!focusIfPossible(opener.current)) focusIfPossible(latest.current.returnFocus?.());
      }, 0);
    }
    function onCancel(event: Event) {
      event.preventDefault();
      latest.current.onRequestClose('escape');
    }
    function onClose() {
      // `close` llega en diferido: si ya se reabrió (StrictMode), es de la apertura anterior.
      if (el?.open) return;
      // Cerrado por el navegador aunque `open` siga en true: informar como Escape.
      if (latest.current.open) latest.current.onRequestClose('escape');
      restoreFocus();
    }
    el.addEventListener('cancel', onCancel);
    el.addEventListener('close', onClose);
    return () => {
      el.removeEventListener('cancel', onCancel);
      el.removeEventListener('close', onClose);
      // Desmontado sin pasar por open={false} (`{open && <Modal open … />}`)
      if (el.open) {
        el.close();
        restoreFocus();
      }
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className={cx('ds-modal', className)}
      aria-labelledby={titleId}
      aria-describedby={children ? bodyId : undefined}
    >
      <h2 className="ds-modal__title" id={titleId}>
        {title}
      </h2>
      {children && (
        <div className="ds-modal__body" id={bodyId}>
          {children}
        </div>
      )}
      <div className="ds-modal__actions">
        {actions ?? (
          <>
            <Button ref={cancelRef} onClick={() => onRequestClose('cancel')}>
              {cancelLabel}
            </Button>
            <Button ref={confirmRef} emphasis={confirmEmphasis} onClick={() => onRequestClose('confirm')}>
              {confirmLabel}
            </Button>
          </>
        )}
      </div>
    </dialog>
  );
}
