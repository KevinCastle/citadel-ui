import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { Button, IconButton, Modal } from '../src';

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

  it('emphasis es secondary por defecto; size sm y block se reflejan como data-*', () => {
    render(<><Button>Uno</Button><Button size="sm" block>Dos</Button></>);
    const [one, two] = screen.getAllByRole('button');
    expect(one).toHaveAttribute('data-emphasis', 'secondary');
    expect(one).not.toHaveAttribute('data-size');
    expect(one).not.toHaveAttribute('data-block');
    expect(two).toHaveAttribute('data-size', 'sm');
    expect(two).toHaveAttribute('data-block', '');
  });

  it('icono decorativo: el nombre sigue siendo el texto y respeta iconPosition', () => {
    render(<Button icon={<svg data-testid="ico" />} iconPosition="end">Borrar</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveAccessibleName('Borrar');
    const icon = screen.getByTestId('ico').parentElement!;
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(button.lastElementChild).toBe(icon);
  });
});

describe('IconButton', () => {
  it('toma el nombre de label, es quiet por defecto y cuadrado (ds-icon-button)', () => {
    render(<IconButton label="Borrar fila"><svg /></IconButton>);
    const button = screen.getByRole('button', { name: 'Borrar fila' });
    expect(button).toHaveAttribute('data-emphasis', 'quiet');
    expect(button).toHaveClass('ds-button', 'ds-icon-button');
    expect(button).toHaveAttribute('type', 'button');
  });

  it('busy bloquea la activación', async () => {
    const onClick = vi.fn();
    render(<IconButton label="Copiar" busy onClick={onClick}><svg /></IconButton>);
    await userEvent.click(screen.getByRole('button', { name: 'Copiar' }));
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true');
  });
});

describe('Modal confirmEmphasis', () => {
  it('critical se aplica a la acción de confirmar', () => {
    render(
      <Modal open title="¿Borrar?" cancelLabel="Cancelar" confirmLabel="Borrar" confirmEmphasis="critical" onRequestClose={() => {}} />,
    );
    expect(screen.getByRole('button', { name: 'Borrar' })).toHaveAttribute('data-emphasis', 'critical');
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveAttribute('data-emphasis', 'secondary');
  });
});
