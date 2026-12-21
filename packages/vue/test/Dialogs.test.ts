import { fireEvent, render, screen, waitFor } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { defineComponent, h, ref } from 'vue';
import { vi } from 'vitest';
import { Button, InputText, Modal, Tooltip } from '../src';

function discardFlow(onReason: (r: string) => void = () => {}, removeTriggerOnConfirm = false, disableTriggerOnConfirm = false) {
  const open = ref(false);
  const showTrigger = ref(true);
  const triggerDisabled = ref(false);
  return defineComponent(() => () => [
    h(InputText, { label: 'Nota' }),
    showTrigger.value ? h(Button, { disabled: triggerDisabled.value, onClick: () => (open.value = true) }, () => 'Descartar cambios') : null,
    h(Modal, {
      open: open.value,
      title: '¿Descartar los cambios?',
      cancelLabel: 'Seguir editando',
      confirmLabel: 'Descartar',
      returnFocus: () => document.querySelector<HTMLElement>('input'),
      onRequestClose: (reason: string) => {
        onReason(reason);
        open.value = false;
        if (reason === 'confirm' && removeTriggerOnConfirm) showTrigger.value = false;
        if (reason === 'confirm' && disableTriggerOnConfirm) triggerDisabled.value = true;
      },
    }, { default: () => 'Se perderá lo que no hayas guardado.' }),
  ]);
}

describe('Modal (Vue)', () => {
  it('al abrir: diálogo con nombre y descripción, foco en la acción segura', async () => {
    render(discardFlow());
    await userEvent.click(screen.getByRole('button', { name: 'Descartar cambios' }));
    const dialog = await screen.findByRole('dialog', { name: '¿Descartar los cambios?' });
    expect(dialog).toHaveAccessibleDescription('Se perderá lo que no hayas guardado.');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Seguir editando' })).toHaveFocus());
  });

  it('Escape informa "escape" y devuelve el foco al disparador', async () => {
    const onReason = vi.fn();
    render(discardFlow(onReason));
    const trigger = screen.getByRole('button', { name: 'Descartar cambios' });
    await userEvent.click(trigger);
    const dialog = await screen.findByRole('dialog');
    await fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(onReason).toHaveBeenCalledWith('escape');
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('confirmar informa "confirm"; si el disparador desaparece, el foco va a returnFocus', async () => {
    const onReason = vi.fn();
    render(discardFlow(onReason, true));
    await userEvent.click(screen.getByRole('button', { name: 'Descartar cambios' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Descartar' }));
    expect(onReason).toHaveBeenCalledWith('confirm');
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Nota' })).toHaveFocus());
  });
});

describe('Modal (Vue) · foco', () => {
  it('si el disparador queda deshabilitado, el foco va a returnFocus (no se pierde en body)', async () => {
    render(discardFlow(() => {}, false, true));
    await userEvent.click(screen.getByRole('button', { name: 'Descartar cambios' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Descartar' }));
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Nota' })).toHaveFocus());
  });
});

describe('Modal (Vue) · montado solo mientras está abierto', () => {
  it('al desmontarse devuelve el foco y no informa de más', async () => {
    const onReason = vi.fn();
    const open = ref(false);
    render(defineComponent(() => () => [
      h(Button, { onClick: () => (open.value = true) }, () => 'Abrir'),
      open.value
        ? h(Modal, { open: true, title: 'Título', cancelLabel: 'No', confirmLabel: 'Sí', onRequestClose: (r: string) => { onReason(r); open.value = false; } })
        : null,
    ]));
    const trigger = screen.getByRole('button', { name: 'Abrir' });
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('button', { name: 'No' }));
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(onReason.mock.calls).toEqual([['cancel']]);
  });
});

describe('Tooltip (Vue)', () => {
  function tip() {
    return defineComponent(() => () => [
      h('p', { id: 'previa' }, 'Descripción previa'),
      h(Tooltip, { text: 'Se usa la zona horaria del espacio.', describedby: 'previa' }, {
        default: ({ triggerProps }: { triggerProps: Record<string, unknown> }) =>
          h('button', { ...triggerProps, type: 'button', 'aria-label': 'Ayuda sobre el día' }, '?'),
      }),
    ]);
  }

  it('se abre con el foco del teclado y lo describe sin borrar descripciones previas', async () => {
    render(tip());
    const trigger = screen.getByRole('button', { name: 'Ayuda sobre el día' });
    await userEvent.tab();
    expect(trigger).toHaveFocus();
    const tooltip = await screen.findByRole('tooltip');
    expect(tooltip).toHaveTextContent('Se usa la zona horaria del espacio.');
    await waitFor(() => expect(trigger.getAttribute('aria-describedby')).toContain(tooltip.id));
    expect(trigger.getAttribute('aria-describedby')).toContain('previa');
  });

  it('Escape lo cierra y el foco sigue en el disparador', async () => {
    render(tip());
    const trigger = screen.getByRole('button', { name: 'Ayuda sobre el día' });
    await userEvent.tab();
    await screen.findByRole('tooltip');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });
});
