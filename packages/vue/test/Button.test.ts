import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { defineComponent, h, ref } from 'vue';
import { vi } from 'vitest';
import { Button, IconButton, Modal } from '../src';

describe('Button (Vue)', () => {
  it('es type="button" por defecto: no envía el formulario por accidente', async () => {
    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    render(defineComponent(() => () => h('form', { onSubmit }, [h(Button, null, () => 'Descartar')])));
    await userEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('busy: varias activaciones rápidas no envían ni emiten click', async () => {
    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    const onClick = vi.fn();
    render(
      defineComponent(() => () =>
        h('form', { onSubmit }, [
          h('input', { 'aria-label': 'Nombre' }),
          h(Button, { type: 'submit', busy: true, onClick }, () => 'Guardar'),
        ]),
      ),
    );
    await userEvent.dblClick(screen.getByRole('button', { name: 'Guardar' }));
    await userEvent.type(screen.getByLabelText('Nombre'), 'x{Enter}');
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('busy: conserva nombre y foco, y expone aria-disabled / aria-busy', async () => {
    const busy = ref(false);
    render(defineComponent(() => () => h(Button, { type: 'submit', busy: busy.value }, () => 'Guardar')));
    const button = screen.getByRole('button', { name: 'Guardar' });
    await userEvent.tab();
    expect(button).toHaveFocus();
    busy.value = true;
    await Promise.resolve();
    expect(button).toHaveFocus();
    expect(button).toHaveAccessibleName('Guardar');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).not.toBeDisabled();
  });

  it('sin busy emite click una vez', async () => {
    const onClick = vi.fn();
    render(Button, { props: { onClick }, slots: { default: 'Guardar' } });
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('emphasis es secondary por defecto; size sm y block se reflejan como data-*', () => {
    render(defineComponent(() => () => [h(Button, null, () => 'Uno'), h(Button, { size: 'sm', block: true }, () => 'Dos')]));
    const [one, two] = screen.getAllByRole('button');
    expect(one).toHaveAttribute('data-emphasis', 'secondary');
    expect(one).not.toHaveAttribute('data-size');
    expect(one).not.toHaveAttribute('data-block');
    expect(two).toHaveAttribute('data-size', 'sm');
    expect(two).toHaveAttribute('data-block', '');
  });

  it('slot icon decorativo: el nombre sigue siendo el texto y respeta iconPosition', () => {
    render(Button, {
      props: { iconPosition: 'end' },
      slots: { default: 'Borrar', icon: '<svg data-testid="ico" />' },
    });
    const button = screen.getByRole('button');
    expect(button).toHaveAccessibleName('Borrar');
    const icon = screen.getByTestId('ico').parentElement!;
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(button.lastElementChild).toBe(icon);
  });

  it('sin slot icon no deja un contenedor vacío', () => {
    render(Button, { slots: { default: 'Guardar' } });
    expect(screen.getByRole('button').querySelector('.ds-button__icon')).toBeNull();
  });
});

describe('IconButton (Vue)', () => {
  it('toma el nombre de label, es quiet por defecto y cuadrado (ds-icon-button)', () => {
    render(IconButton, { props: { label: 'Borrar fila' }, slots: { default: '<svg />' } });
    const button = screen.getByRole('button', { name: 'Borrar fila' });
    expect(button).toHaveAttribute('data-emphasis', 'quiet');
    expect(button).toHaveClass('ds-button', 'ds-icon-button');
    expect(button).toHaveAttribute('type', 'button');
  });

  it('busy bloquea la activación', async () => {
    const onClick = vi.fn();
    render(IconButton, { props: { label: 'Copiar', busy: true, onClick }, slots: { default: '<svg />' } });
    await userEvent.click(screen.getByRole('button', { name: 'Copiar' }));
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true');
  });
});

describe('Modal confirmEmphasis (Vue)', () => {
  it('critical se aplica a la acción de confirmar', () => {
    render(Modal, {
      props: { open: true, title: '¿Borrar?', cancelLabel: 'Cancelar', confirmLabel: 'Borrar', confirmEmphasis: 'critical' },
    });
    expect(screen.getByRole('button', { name: 'Borrar' })).toHaveAttribute('data-emphasis', 'critical');
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveAttribute('data-emphasis', 'secondary');
  });
});
