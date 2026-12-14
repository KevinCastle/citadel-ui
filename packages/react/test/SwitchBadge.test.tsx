import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { vi } from 'vitest';
import { Badge, Switch } from '../src';

describe('Switch', () => {
  it('expone rol switch con estado y etiqueta estable', () => {
    const { rerender } = render(<Switch label="Vista previa en vivo" on={false} />);
    const sw = screen.getByRole('switch', { name: 'Vista previa en vivo' });
    expect(sw).not.toBeChecked();
    rerender(<Switch label="Vista previa en vivo" on />);
    expect(screen.getByRole('switch', { name: 'Vista previa en vivo' })).toBeChecked();
  });

  it('una activación por teclado produce una sola solicitud y no cambia sin confirmar', async () => {
    const onRequestChange = vi.fn();
    render(<Switch label="Vista previa" on={false} onRequestChange={onRequestChange} />);
    const sw = screen.getByRole('switch');
    sw.focus();
    await userEvent.keyboard(' ');
    expect(onRequestChange).toHaveBeenCalledTimes(1);
    expect(onRequestChange).toHaveBeenCalledWith(true);
    expect(sw).not.toBeChecked();
  });

  it('pending bloquea solicitudes y conserva el foco; un fallo restaura el valor', async () => {
    const onRequestChange = vi.fn();
    function Demo() {
      const [on, setOn] = useState(false);
      const [pending, setPending] = useState(false);
      return (
        <>
          <Switch
            label="Vista previa"
            on={on}
            pending={pending}
            onRequestChange={(next) => { onRequestChange(next); setOn(next); setPending(true); }}
          />
          <button onClick={() => { setOn(false); setPending(false); }}>falla</button>
        </>
      );
    }
    render(<Demo />);
    const sw = screen.getByRole('switch');
    sw.focus();
    await userEvent.keyboard(' ');
    await userEvent.keyboard(' ');
    expect(onRequestChange).toHaveBeenCalledTimes(1);
    expect(sw).toHaveFocus();
    expect(sw).toHaveAttribute('aria-busy', 'true');
    expect(sw).toBeChecked();
    await userEvent.click(screen.getByText('falla'));
    expect(sw).not.toBeChecked();
  });
});

describe('Badge', () => {
  it('texto normal, sin tabindex ni región viva', () => {
    render(<Badge tone="attention">Sin guardar</Badge>);
    const badge = screen.getByText('Sin guardar');
    expect(badge).toHaveAttribute('data-tone', 'attention');
    expect(badge).not.toHaveAttribute('tabindex');
    expect(badge).not.toHaveAttribute('aria-live');
  });
});
