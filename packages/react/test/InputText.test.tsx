import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { InputText } from '../src';

describe('InputText', () => {
  it('pulsar la etiqueta enfoca el campo correcto aunque haya varias instancias', async () => {
    render(
      <>
        <InputText label="Nombre del espacio" />
        <InputText label="Correo" />
      </>,
    );
    await userEvent.click(screen.getByText('Correo'));
    expect(screen.getByRole('textbox', { name: 'Correo' })).toHaveFocus();
    await userEvent.click(screen.getByText('Nombre del espacio'));
    expect(screen.getByRole('textbox', { name: 'Nombre del espacio' })).toHaveFocus();
  });

  it('vincula ayuda y error con aria-describedby y marca aria-invalid', () => {
    render(
      <InputText
        label="Nombre del espacio"
        hint="Visible en el resumen"
        error="Escribe un nombre para tu espacio"
        aria-describedby="externa"
        defaultValue="Taller"
      />,
    );
    const input = screen.getByRole('textbox', { name: 'Nombre del espacio' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(/Visible en el resumen/);
    expect(input).toHaveAccessibleDescription(/Escribe un nombre para tu espacio/);
    expect(input.getAttribute('aria-describedby')?.split(' ')[0]).toBe('externa');
    // el error mantiene el texto introducido
    expect(input).toHaveValue('Taller');
  });

  it('sin error no hay aria-invalid', () => {
    render(<InputText label="Nombre" />);
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
  });

  it('onValueChange recibe el texto sin transformar', async () => {
    const onValueChange = vi.fn();
    render(<InputText label="Nombre" onValueChange={onValueChange} />);
    await userEvent.type(screen.getByRole('textbox'), ' Hola ');
    expect(onValueChange).toHaveBeenLastCalledWith(' Hola ');
  });

  it('readOnly se puede enfocar y no cambia', async () => {
    render(<InputText label="Nombre" readOnly defaultValue="Fijo" />);
    const input = screen.getByRole('textbox');
    await userEvent.tab();
    expect(input).toHaveFocus();
    await userEvent.type(input, 'x');
    expect(input).toHaveValue('Fijo');
  });

  it('required se comunica con el atributo nativo; el asterisco es decorativo', () => {
    render(<InputText label="Nombre" required />);
    const input = screen.getByRole('textbox', { name: 'Nombre' });
    expect(input).toBeRequired();
  });
});

describe('InputText · ref', () => {
  it('el ref apunta al input', () => {
    const ref = { current: null as HTMLInputElement | null };
    render(<InputText label="Nombre" ref={ref} />);
    ref.current?.focus();
    expect(screen.getByRole('textbox', { name: 'Nombre' })).toHaveFocus();
  });
});
