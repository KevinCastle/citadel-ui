import { forwardRef, type ChangeEvent, type InputHTMLAttributes } from 'react';
import { FieldShell, useField, type FieldOwnProps } from './Field';
import { cx } from './utils';

type NativeInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'defaultValue' | 'children'>;

export interface InputTextProps extends NativeInputProps, FieldOwnProps {
  value?: string;
  defaultValue?: string;
  /** Recibe el texto tal como lo escribió la persona, sin transformar. */
  onValueChange?: (value: string) => void;
  type?: 'text' | 'email' | 'search' | 'tel' | 'url' | 'password';
  /** Clase para el input; `className` se aplica al contenedor. */
  inputClassName?: string;
}

export const InputText = forwardRef<HTMLInputElement, InputTextProps>(function InputText(
  { label, labelAction, hint, error, id, type = 'text', required, className, inputClassName, onChange, onValueChange, 'aria-describedby': describedBy, ...rest },
  ref,
) {
  const field = useField('input', id, hint, error, describedBy);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange?.(event);
    onValueChange?.(event.target.value);
  }

  return (
    <FieldShell className={className} label={label} labelAction={labelAction} hint={hint} error={error} required={required} {...field}>
      <input
        {...rest}
        {...field.controlProps}
        ref={ref}
        type={type}
        required={required}
        className={cx('ds-input', inputClassName)}
        onChange={handleChange}
      />
    </FieldShell>
  );
});
