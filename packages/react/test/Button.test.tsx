import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { Button } from '../src';

describe('Button', () => {
  it('es type="button" por defecto: no envía el formulario por accidente', async () => {
    const onSubmit = vi.fn((e: SubmitEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit as never}>
        <Button>Descartar</Button>
      </form>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('busy: varias activaciones rápidas no envían ni llaman a onClick', async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const onClick = vi.fn();
    render(
      <form onSubmit={onSubmit}>
        <input aria-label="Nombre" />
        <Button type="submit" busy onClick={onClick}>
          Guardar
        </Button>
      </form>,
    );
    const button = screen.getByRole('button', { name: 'Guardar' });
    await userEvent.dblClick(button);
    // envío implícito con Enter desde un campo
    await userEvent.type(screen.getByLabelText('Nombre'), 'x{Enter}');
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('busy: conserva nombre y foco, y expone aria-disabled / aria-busy', async () => {
    const { rerender } = render(<Button type="submit">Guardar</Button>);
    const button = screen.getByRole('button', { name: 'Guardar' });
    await userEvent.tab();
    expect(button).toHaveFocus();

    rerender(<Button type="submit" busy>Guardar</Button>);
    expect(button).toHaveFocus();
    expect(button).toHaveAccessibleName('Guardar');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).not.toBeDisabled();
  });

  it('emphasis se refleja como data-emphasis', () => {
    render(<Button emphasis="primary">Guardar</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-emphasis', 'primary');
  });
});
