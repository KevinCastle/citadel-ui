import { forwardRef, type ButtonHTMLAttributes, type MouseEvent } from 'react';
import { cx } from './utils';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** Énfasis visual. `primary` para la acción principal de la pantalla. */
  emphasis?: 'primary' | 'quiet';
  /** `button` por defecto, para que un botón dentro de un formulario no lo envíe por accidente. */
  type?: 'button' | 'submit';
  /** Operación en curso: conserva texto y anchura, y bloquea nuevas activaciones (también el envío del formulario). */
  busy?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { emphasis = 'quiet', type = 'button', busy = false, disabled, className, onClick, children, ...rest },
  ref,
) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (busy) {
      // Con aria-disabled el botón sigue siendo enfocable, así que bloqueamos aquí
      // la activación y el envío implícito del formulario.
      event.preventDefault();
      return;
    }
    onClick?.(event);
  }

  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      className={cx('ds-button', className)}
      data-emphasis={emphasis}
      disabled={disabled}
      aria-busy={busy || undefined}
      aria-disabled={busy || undefined}
      onClick={handleClick}
    >
      {children}
    </button>
  );
});
