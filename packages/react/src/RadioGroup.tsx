import {
  createContext, forwardRef, useContext, useId, useState,
  type ChangeEvent, type FieldsetHTMLAttributes, type InputHTMLAttributes, type ReactNode,
} from 'react';
import { cx } from './utils';

interface RadioGroupContextValue {
  name: string;
  value: string | null;
  disabled: boolean;
  select: (value: string) => void;
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export interface RadioGroupProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'onChange' | 'defaultValue'> {
  /** Etiqueta común del grupo. */
  legend: ReactNode;
  /** Por defecto, un `name` único por instancia: dos grupos nunca se mezclan. */
  name?: string;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  children: ReactNode;
}

export const RadioGroup = forwardRef<HTMLFieldSetElement, RadioGroupProps>(function RadioGroup(
  { legend, name, value, defaultValue = null, onValueChange, disabled = false, className, children, ...rest },
  ref,
) {
  const autoName = `ds-radio-${useId()}`;
  const [internal, setInternal] = useState<string | null>(defaultValue);
  const current = value !== undefined ? value : internal;

  function select(next: string) {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }

  return (
    <fieldset {...rest} ref={ref} disabled={disabled} className={cx('ds-fieldset', className)}>
      <legend className="ds-fieldset__legend">{legend}</legend>
      <div className="ds-fieldset__options">
        <RadioGroupContext.Provider value={{ name: name ?? autoName, value: current, disabled, select }}>
          {children}
        </RadioGroupContext.Provider>
      </div>
    </fieldset>
  );
});

type NativeRadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'children'>;

export interface RadioButtonProps extends NativeRadioProps {
  value: string;
  label: ReactNode;
  /** Clase para el input; `className` se aplica a la etiqueta contenedora. */
  inputClassName?: string;
}

/** Dentro de `RadioGroup` toma name y estado del grupo; fuera, se usa como radio nativo (name, checked, onChange). */
export const RadioButton = forwardRef<HTMLInputElement, RadioButtonProps>(function RadioButton(
  { value, label, className, inputClassName, onChange, ...rest },
  ref,
) {
  const group = useContext(RadioGroupContext);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange?.(event);
    if (group && event.target.checked) group.select(value);
  }

  const groupProps = group ? { name: group.name, checked: group.value === value } : {};

  return (
    <label className={cx('ds-choice', className)}>
      <input
        {...rest}
        {...groupProps}
        ref={ref}
        type="radio"
        value={value}
        className={cx('ds-radio', inputClassName)}
        onChange={handleChange}
      />
      <span className="ds-choice__label">{label}</span>
    </label>
  );
});
