// Estructura compartida de etiqueta + control + ayuda + error (contrato común de las fichas).
import { useId, type ReactNode } from 'react';
import { cx, joinIds } from './utils';

export interface FieldOwnProps {
  /** Etiqueta persistente encima del campo. Obligatoria. */
  label: ReactNode;
  hint?: ReactNode;
  /** Si hay error visible, se marca aria-invalid y se vincula con aria-describedby. */
  error?: ReactNode;
  /** Acción junto a la etiqueta, fuera del <label> (p. ej. un botón de ayuda con Tooltip). */
  labelAction?: ReactNode;
}

export function useField(prefix: string, id: string | undefined, hint: unknown, error: unknown, describedBy?: string) {
  const autoId = useId();
  const controlId = id ?? `ds-${prefix}-${autoId}`;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  return {
    controlId,
    hintId,
    errorId,
    controlProps: {
      id: controlId,
      'aria-invalid': error ? (true as const) : undefined,
      'aria-describedby': joinIds(describedBy, hintId, errorId),
    },
  };
}

interface FieldShellProps extends FieldOwnProps {
  className?: string;
  controlId: string;
  hintId?: string;
  errorId?: string;
  required?: boolean;
  children: ReactNode;
}

export function FieldShell({ className, label, labelAction, hint, error, controlId, hintId, errorId, required, children }: FieldShellProps) {
  const labelEl = (
    <label className="ds-field__label" htmlFor={controlId}>
      {label}
      {required && (
        <span className="ds-field__required" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
  return (
    <div className={cx('ds-field', className)}>
      {labelAction ? (
        <div className="ds-field__label-row">
          {labelEl}
          {labelAction}
        </div>
      ) : (
        labelEl
      )}
      {children}
      {hint && (
        <p className="ds-field__hint" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className="ds-field__error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}
