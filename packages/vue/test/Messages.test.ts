import { render, screen, waitFor } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { defineComponent, h, nextTick, ref } from 'vue';
import { vi } from 'vitest';
import { Banner, Button, Modal, SnackbarProvider, useSnackbar } from '../src';

describe('Banner (Vue)', () => {
  it('announce=off: lectura normal, sin región viva', () => {
    render(Banner, { props: { message: 'Info previa' } });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('assertive usa role=alert con el mensaje insertado tras montar', async () => {
    render(Banner, { props: { tone: 'error', announce: 'assertive', message: 'Falló' } });
    const alert = screen.getByRole('alert');
    await waitFor(() => expect(alert).toHaveTextContent('Falló'));
  });

  it('la región viva contiene solo el mensaje, no el texto del botón', async () => {
    render(Banner, { props: { tone: 'error', announce: 'assertive', message: 'Falló', action: { label: 'Reintentar', run: () => {} } } });
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Falló'));
    expect(screen.getByRole('alert')).not.toHaveTextContent('Reintentar');
  });

  it('la acción bloquea reintentos duplicados mientras su promesa está pendiente', async () => {
    let resolve!: () => void;
    const run = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    render(Banner, { props: { tone: 'error', message: 'Falló', action: { label: 'Reintentar', run } } });
    const retry = screen.getByRole('button', { name: 'Reintentar' });
    await userEvent.click(retry);
    await userEvent.click(retry);
    expect(run).toHaveBeenCalledTimes(1);
    expect(retry).toHaveAttribute('aria-busy', 'true');
    resolve();
    await waitFor(() => expect(retry).not.toHaveAttribute('aria-busy'));
  });

  it('al retirarse con el foco dentro, lo mueve a restoreFocusTo', async () => {
    const failed = ref(true);
    const save = ref<InstanceType<typeof Button>>();
    render(defineComponent(() => () => [
      h(Button, { ref: save }, () => 'Guardar'),
      failed.value
        ? h(Banner, {
            tone: 'error', message: 'Falló',
            action: { label: 'Reintentar', run: () => { failed.value = false; } },
            restoreFocusTo: () => save.value?.$el as HTMLElement,
          })
        : null,
    ]));
    screen.getByRole('button', { name: 'Reintentar' }).focus();
    await userEvent.keyboard('{Enter}');
    await nextTick();
    expect(screen.queryByText('Falló')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Guardar' })).toHaveFocus();
  });
});

describe('Snackbar (Vue)', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => vi.useRealTimers());

  const Trigger = defineComponent({
    props: { message: { type: String, required: true } },
    setup(props) {
      const { notify } = useSnackbar();
      return () => h('button', { onClick: () => notify(props.message) }, `avisar ${props.message}`);
    },
  });

  function app(...messages: string[]) {
    return defineComponent(() => () =>
      h(SnackbarProvider, { durationMs: 1000 }, () => messages.map((m) => h(Trigger, { message: m }))),
    );
  }

  it('la región status existe siempre y el aviso no toma el foco', async () => {
    render(app('Preferencias guardadas'));
    const region = screen.getByRole('status');
    expect(region).toBeEmptyDOMElement();
    const trigger = screen.getByRole('button', { name: 'avisar Preferencias guardadas' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await nextTick();
    expect(region).toHaveTextContent('Preferencias guardadas');
    expect(trigger).toHaveFocus();
    vi.advanceTimersByTime(1000);
    await nextTick();
    expect(region).toBeEmptyDOMElement();
  });

  it('el segundo mensaje espera al primero; duplicados consecutivos se agrupan', async () => {
    render(app('A', 'B'));
    await userEvent.click(screen.getByText('avisar A'));
    await userEvent.click(screen.getByText('avisar A'));
    await userEvent.click(screen.getByText('avisar B'));
    await nextTick();
    expect(screen.getByRole('status')).toHaveTextContent('A');
    vi.advanceTimersByTime(1000);
    await nextTick();
    expect(screen.getByRole('status')).toHaveTextContent('B');
  });

  it('se pausa con el puntero encima y se cierra con el botón', async () => {
    render(app('Hola'));
    await userEvent.click(screen.getByText('avisar Hola'));
    await nextTick();
    await userEvent.hover(screen.getByText('Hola'));
    vi.advanceTimersByTime(5000);
    await nextTick();
    expect(screen.getByRole('status')).toHaveTextContent('Hola');
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }));
    await waitFor(() => expect(screen.getByRole('status')).toBeEmptyDOMElement());
  });

  it.each([false, true])('con un modal abierto, el aviso vive dentro de él y luego vuelve (desmontar: %s)', async (unmount) => {
    const open = ref(false);
    render(defineComponent(() => () =>
      h(SnackbarProvider, { durationMs: 1000 }, () => [
        h(Trigger, { message: 'Hola' }),
        open.value || !unmount
          ? h(Modal, { open: open.value, title: 'Título', cancelLabel: 'No', confirmLabel: 'Sí' }, { default: () => h(Trigger, { message: 'Dentro' }) })
          : null,
      ]),
    ));
    const region = screen.getByRole('status');
    open.value = true;
    await waitFor(() => expect(screen.getByRole('dialog')).toContainElement(region));
    await userEvent.click(screen.getByText('avisar Dentro'));
    await nextTick();
    expect(region).toHaveTextContent('Dentro');
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }));
    await nextTick();
    expect(region).toBeEmptyDOMElement();
    open.value = false;
    await waitFor(() => expect(region.closest('dialog')).toBeNull());
    expect(region).toBeInTheDocument();
    await userEvent.click(screen.getByText('avisar Hola'));
    await nextTick();
    expect(region).toHaveTextContent('Hola');
  });
});
