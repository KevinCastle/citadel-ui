import { forwardRef, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { cx } from './utils';

export type ButtonEmphasis = 'primary' | 'secondary' | 'quiet' | 'critical';
export type ButtonSize = 'sm' | 'md';

interface ButtonBaseProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** `button` por defecto, para que un botón dentro de un formulario no lo envíe por accidente. */
  type?: 'button' | 'submit';
  /** `md` (44 px, por defecto) o `sm` (32 px). */
  size?: ButtonSize;
  /** Operación en curso: conserva texto y anchura, y bloquea nuevas activaciones (también el envío del formulario). */
  busy?: boolean;
}

export interface ButtonProps extends ButtonBaseProps {
  /**
   * Énfasis visual. `primary` para la acción principal de la pantalla, `secondary` (por defecto) para el resto,
   * `quiet` para acciones de baja prioridad y `critical` para acciones destructivas (con un verbo explícito).
   */
  emphasis?: ButtonEmphasis;
  /** Ocupa todo el ancho disponible. */
  block?: boolean;
  /** Icono decorativo junto al texto. El nombre del botón sigue siendo el texto. */
  icon?: ReactNode;
  /** Lado del icono. */
  iconPosition?: 'start' | 'end';
}

function guardBusy(busy: boolean, onClick: ButtonBaseProps['onClick']) {
  return (event: MouseEvent<HTMLButtonElement>) => {
    if (busy) {
      // Con aria-disabled el botón sigue siendo enfocable, así que bloqueamos aquí
      // la activación y el envío implícito del formulario.
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <span className="ds-button__icon" aria-hidden="true">
      {children}
    </span>
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    emphasis = 'secondary', size = 'md', block = false, icon, iconPosition = 'start',
    type = 'button', busy = false, disabled, className, onClick, children, ...rest
  },
  ref,
) {
  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      className={cx('ds-button', className)}
      data-emphasis={emphasis}
      data-size={size === 'md' ? undefined : size}
      data-block={block ? '' : undefined}
      disabled={disabled}
      aria-busy={busy || undefined}
      aria-disabled={busy || undefined}
      onClick={guardBusy(busy, onClick)}
    >
      {icon != null && iconPosition === 'start' && <Icon>{icon}</Icon>}
      {children}
      {icon != null && iconPosition === 'end' && <Icon>{icon}</Icon>}
    </button>
  );
});

export interface IconButtonProps extends Omit<ButtonBaseProps, 'aria-label' | 'aria-labelledby'> {
  /** Nombre accesible obligatorio: el botón no tiene texto visible. Acompáñalo de un Tooltip con el mismo texto. */
  label: string;
  /** `quiet` por defecto. */
  emphasis?: ButtonEmphasis;
  /** El icono (decorativo). */
  children: ReactNode;
}

/** Botón solo icono, cuadrado y con el mismo alto que Button de su tamaño (44 o 32 px). */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, emphasis = 'quiet', size = 'md', type = 'button', busy = false, disabled, className, onClick, children, ...rest },
  ref,
) {
  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      className={cx('ds-button', 'ds-icon-button', className)}
      aria-label={label}
      data-emphasis={emphasis}
      data-size={size === 'md' ? undefined : size}
      disabled={disabled}
      aria-busy={busy || undefined}
      aria-disabled={busy || undefined}
      onClick={guardBusy(busy, onClick)}
    >
      <Icon>{children}</Icon>
    </button>
  );
});
