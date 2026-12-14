import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { defineComponent, h, ref } from 'vue';
import { vi } from 'vitest';
import { Button } from '../src';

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
});
