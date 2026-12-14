import { forwardRef, type ChangeEvent, type TextareaHTMLAttributes } from 'react';
import { FieldShell, useField, type FieldOwnProps } from './Field';
import { cx } from './utils';

type NativeTextAreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'defaultValue' | 'children'>;

export interface InputTextAreaProps extends NativeTextAreaProps, FieldOwnProps {
  value?: string;
  defaultValue?: string;
  /** Recibe el texto con sus saltos de línea, sin transformar. */
  onValueChange?: (value: string) => void;
  /** Líneas visibles (mínimo 3 por diseño). */
  rows?: number;
  /** Clase para el textarea; `className` se aplica al contenedor. */
  textareaClassName?: string;
}

export const InputTextArea = forwardRef<HTMLTextAreaElement, InputTextAreaProps>(function InputTextArea(
  { label, labelAction, hint, error, id, rows = 3, required, className, textareaClassName, onChange, onValueChange, 'aria-describedby': describedBy, ...rest },
  ref,
) {
  const field = useField('textarea', id, hint, error, describedBy);

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    onChange?.(event);
    onValueChange?.(event.target.value);
  }

  return (
    <FieldShell className={className} label={label} labelAction={labelAction} hint={hint} error={error} required={required} {...field}>
      <textarea
        {...rest}
        {...field.controlProps}
        ref={ref}
        rows={Math.max(1, rows)}
        required={required}
        className={cx('ds-input ds-textarea', textareaClassName)}
        onChange={handleChange}
      />
    </FieldShell>
  );
});
