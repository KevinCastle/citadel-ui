import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { vi } from 'vitest';
import { InputSelect, InputTextArea } from '../src';

const days = [
  { value: 'mon', label: 'Lunes' },
  { value: 'fri', label: 'Viernes' },
  { value: 'sun', label: 'Domingo', disabled: true },
];

describe('InputTextArea', () => {
  it('conserva saltos de línea y Enter no envía el formulario', async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const onValueChange = vi.fn();
    render(
      <form onSubmit={onSubmit}>
        <InputTextArea label="Nota para el resumen" onValueChange={onValueChange} />
      </form>,
    );
    const area = screen.getByRole('textbox', { name: 'Nota para el resumen' });
    await userEvent.type(area, 'Uno{Enter}{Enter}Dos');
    expect(onValueChange).toHaveBeenLastCalledWith('Uno\n\nDos');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('3 filas por defecto y mismo contrato de ayuda y error', () => {
    render(<InputTextArea label="Nota" hint="Texto plano" error="Demasiado larga" />);
    const area = screen.getByRole('textbox', { name: 'Nota' });
    expect(area).toHaveAttribute('rows', '3');
    expect(area).toHaveAttribute('aria-invalid', 'true');
    expect(area).toHaveAccessibleDescription('Texto plano Demasiado larga');
  });
});

describe('InputSelect', () => {
  it('emite la clave una sola vez al elegir', async () => {
    const onValueChange = vi.fn();
    render(<InputSelect label="Día de entrega" options={days} onValueChange={onValueChange} />);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Día de entrega' }), 'Viernes');
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith('fri');
  });

  it('la opción inicial representa null y no satisface required', async () => {
    const onValueChange = vi.fn();
    function Controlled() {
      const [v, setV] = useState<string | null>('fri');
      return <InputSelect label="Día" options={days} required value={v} onValueChange={(x) => { setV(x); onValueChange(x); }} />;
    }
    render(<Controlled />);
    const select = screen.getByRole('combobox', { name: 'Día' }) as HTMLSelectElement;
    expect(select).toBeValid();
    await userEvent.selectOptions(select, 'Selecciona una opción');
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(select).toBeInvalid();
  });

  it('respeta opciones deshabilitadas', () => {
    render(<InputSelect label="Día" options={days} />);
    expect(screen.getByRole('option', { name: 'Domingo' })).toBeDisabled();
  });
});
