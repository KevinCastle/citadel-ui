import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { defineComponent, h, nextTick, ref } from 'vue';
import { Badge, Switch } from '../src';

describe('Switch (Vue)', () => {
  it('expone rol switch con estado y etiqueta estable', async () => {
    const on = ref(false);
    render(defineComponent(() => () => h(Switch, { label: 'Vista previa en vivo', on: on.value })));
    const sw = screen.getByRole('switch', { name: 'Vista previa en vivo' });
    expect(sw).not.toBeChecked();
    on.value = true;
    await nextTick();
    expect(sw).toBeChecked();
  });

  it('una activación por teclado produce una sola solicitud y no cambia sin confirmar', async () => {
    const requests: boolean[] = [];
    render(Switch, { props: { label: 'Vista previa', on: false, onRequestChange: (v: boolean) => requests.push(v) } });
    const sw = screen.getByRole('switch');
    sw.focus();
    await userEvent.keyboard(' ');
    expect(requests).toEqual([true]);
    expect(sw).not.toBeChecked();
  });

  it('pending bloquea solicitudes y conserva el foco; un fallo restaura el valor', async () => {
    const requests: boolean[] = [];
    const on = ref(false);
    const pending = ref(false);
    render(defineComponent(() => () => [
      h(Switch, {
        label: 'Vista previa', on: on.value, pending: pending.value,
        onRequestChange: (v: boolean) => { requests.push(v); on.value = v; pending.value = true; },
      }),
      h('button', { onClick: () => { on.value = false; pending.value = false; } }, 'falla'),
    ]));
    const sw = screen.getByRole('switch');
    sw.focus();
    await userEvent.keyboard(' ');
    await userEvent.keyboard(' ');
    expect(requests).toEqual([true]);
    expect(sw).toHaveFocus();
    expect(sw).toHaveAttribute('aria-busy', 'true');
    expect(sw).toBeChecked();
    await userEvent.click(screen.getByText('falla'));
    expect(sw).not.toBeChecked();
  });
});

describe('Badge (Vue)', () => {
  it('texto normal, sin tabindex ni región viva', () => {
    render(Badge, { props: { tone: 'attention' }, slots: { default: 'Sin guardar' } });
    const badge = screen.getByText('Sin guardar');
    expect(badge).toHaveAttribute('data-tone', 'attention');
    expect(badge).not.toHaveAttribute('tabindex');
    expect(badge).not.toHaveAttribute('aria-live');
  });
});
