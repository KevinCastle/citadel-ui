import {
  forwardRef, useEffect, useImperativeHandle, useRef,
  type ChangeEvent, type InputHTMLAttributes, type ReactNode,
} from 'react';
import { cx } from './utils';

type NativeCheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'>;

export interface CheckBoxProps extends NativeCheckboxProps {
  label: ReactNode;
  /** Estado mixto: resume varias elecciones. Lo recalcula el consumidor. */
  mixed?: boolean;
  /** Recibe el siguiente valor. Desde el estado mixto, la primera activación solicita `true`. */
  onCheckedChange?: (checked: boolean) => void;
  /** Clase para el input; `className` se aplica a la etiqueta contenedora. */
  inputClassName?: string;
}

export const CheckBox = forwardRef<HTMLInputElement, CheckBoxProps>(function CheckBox(
  { label, mixed = false, className, inputClassName, onChange, onCheckedChange, ...rest },
  ref,
) {
  const inner = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inner.current as HTMLInputElement);

  // `indeterminate` solo existe como propiedad del DOM.
  useEffect(() => {
    if (inner.current) inner.current.indeterminate = mixed;
  }, [mixed]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const next = mixed ? true : event.target.checked;
    if (mixed) event.target.checked = true;
    // el navegador quita indeterminate al pulsar; lo decide el consumidor
    event.target.indeterminate = mixed;
    onChange?.(event);
    onCheckedChange?.(next);
  }

  return (
    <label className={cx('ds-choice', className)}>
      <input
        {...rest}
        ref={inner}
        type="checkbox"
        className={cx('ds-checkbox', inputClassName)}
        aria-checked={mixed ? 'mixed' : undefined}
        onChange={handleChange}
      />
      <span className="ds-choice__label">{label}</span>
    </label>
  );
});
