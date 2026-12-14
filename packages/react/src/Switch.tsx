import { forwardRef, type ChangeEvent, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from './utils';

type NativeSwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'role' | 'checked' | 'defaultChecked' | 'children'>;

export interface SwitchProps extends NativeSwitchProps {
  /** Etiqueta estable: no cambia con el estado. */
  label: ReactNode;
  /** Valor confirmado. El switch no cambia solo: el consumidor confirma o restaura. */
  on: boolean;
  /** Solicita el nuevo valor. El consumidor actualiza `on` (o lo restaura si falla). */
  onRequestChange?: (next: boolean) => void;
  /** Actualización en curso: conserva el foco y bloquea solicitudes repetidas. */
  pending?: boolean;
  /** Clase para el input; `className` se aplica a la etiqueta contenedora. */
  inputClassName?: string;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { label, on, onRequestChange, pending = false, className, inputClassName, onChange, ...rest },
  ref,
) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange?.(event);
    // Controlado: si el consumidor no cambia `on`, React restaura el estado visual.
    if (pending) return;
    onRequestChange?.(event.target.checked);
  }

  return (
    <label className={cx('ds-switch', className)}>
      <span className="ds-switch__label">{label}</span>
      <input
        {...rest}
        ref={ref}
        type="checkbox"
        role="switch"
        checked={on}
        aria-busy={pending || undefined}
        className={cx('ds-switch__control', inputClassName)}
        onChange={handleChange}
      />
    </label>
  );
});
