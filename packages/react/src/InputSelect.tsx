import { forwardRef, type ChangeEvent, type SelectHTMLAttributes } from 'react';
import { FieldShell, useField, type FieldOwnProps } from './Field';
import { cx } from './utils';

export interface SelectOption {
  /** Clave estable que se guarda (p. ej. "fri"). */
  value: string;
  /** Texto legible (p. ej. "Viernes"). */
  label: string;
  disabled?: boolean;
}

type NativeSelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'value' | 'defaultValue' | 'children' | 'multiple'>;

export interface InputSelectProps extends NativeSelectProps, FieldOwnProps {
  options: SelectOption[];
  /** Clave seleccionada o `null` si no hay selección. */
  value?: string | null;
  defaultValue?: string | null;
  /** Recibe la clave, o `null` si se vuelve a la opción inicial. */
  onValueChange?: (value: string | null) => void;
  /** Texto de la opción inicial, que representa `null` y no satisface `required`. */
  placeholder?: string;
  /** Clase para el select; `className` se aplica al contenedor. */
  selectClassName?: string;
}

export const InputSelect = forwardRef<HTMLSelectElement, InputSelectProps>(function InputSelect(
  {
    label, labelAction, hint, error, id, options, value, defaultValue, placeholder = 'Selecciona una opción',
    required, className, selectClassName, onChange, onValueChange, 'aria-describedby': describedBy, ...rest
  },
  ref,
) {
  const field = useField('select', id, hint, error, describedBy);
  const controlled = value !== undefined;

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    onChange?.(event);
    onValueChange?.(event.target.value === '' ? null : event.target.value);
  }

  return (
    <FieldShell className={className} label={label} labelAction={labelAction} hint={hint} error={error} required={required} {...field}>
      <select
        {...rest}
        {...field.controlProps}
        ref={ref}
        required={required}
        className={cx('ds-input ds-select', selectClassName)}
        {...(controlled ? { value: value ?? '' } : { defaultValue: defaultValue ?? '' })}
        onChange={handleChange}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
});
