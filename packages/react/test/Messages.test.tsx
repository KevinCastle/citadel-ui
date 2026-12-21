import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { vi } from 'vitest';
import { Banner, Button, Modal, SnackbarProvider, useSnackbar } from '../src';

describe('Banner', () => {
  it('announce=off: lectura normal, sin región viva', () => {
    render(<Banner message="Info previa" />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('assertive usa role=alert y polite role=status', () => {
    const { rerender } = render(<Banner tone="error" announce="assertive" message="Falló" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Falló');
    rerender(<Banner tone="info" announce="polite" message="Aviso" key="b" />);
    expect(screen.getByRole('status')).toHaveTextContent('Aviso');
  });

  it('un nuevo render con el mismo error no cambia el DOM (no repite el anuncio)', async () => {
    const { rerender } = render(<Banner tone="error" announce="assertive" message="No se guardaron los cambios" />);
    const message = await screen.findByText('No se guardaron los cambios');
    const records: MutationRecord[] = [];
    const obs = new MutationObserver((r) => records.push(...r));
    obs.observe(message, { childList: true, characterData: true, subtree: true });
    rerender(<Banner tone="error" announce="assertive" message="No se guardaron los cambios" />);
    await Promise.resolve();
    obs.disconnect();
    expect(records).toHaveLength(0);
  });

  it('la región viva contiene solo el mensaje, no el texto del botón', async () => {
    render(<Banner tone="error" announce="assertive" message="Falló" action={{ label: 'Reintentar', run: () => {} }} />);
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Falló'));
    expect(screen.getByRole('alert')).not.toHaveTextContent('Reintentar');
  });

  it('la acción bloquea reintentos duplicados mientras su promesa está pendiente', async () => {
    let resolve!: () => void;
    const run = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    render(<Banner tone="error" message="Falló" action={{ label: 'Reintentar', run }} />);
    const retry = screen.getByRole('button', { name: 'Reintentar' });
    await userEvent.click(retry);
    await userEvent.click(retry);
    expect(run).toHaveBeenCalledTimes(1);
    expect(retry).toHaveAttribute('aria-busy', 'true');
    await act(async () => resolve());
    expect(retry).not.toHaveAttribute('aria-busy');
  });

  it('al retirarse con el foco dentro, lo mueve a restoreFocusTo', async () => {
    function Demo() {
      const [failed, setFailed] = useState(true);
      const save = useRef<HTMLButtonElement>(null);
      return (
        <>
          <Button ref={save}>Guardar</Button>
          {failed && (
            <Banner tone="error" message="Falló" action={{ label: 'Reintentar', run: () => setFailed(false) }}
              restoreFocusTo={() => save.current} />
          )}
        </>
      );
    }
    render(<Demo />);
    screen.getByRole('button', { name: 'Reintentar' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.queryByText('Falló')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Guardar' })).toHaveFocus();
  });
});

describe('Snackbar', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => vi.useRealTimers());

  function Trigger({ message }: { message: string }) {
    const { notify } = useSnackbar();
    return <button onClick={() => notify(message)}>{`avisar ${message}`}</button>;
  }

  it('la región status existe siempre y el aviso no toma el foco', async () => {
    render(
      <SnackbarProvider durationMs={1000}>
        <Trigger message="Preferencias guardadas" />
      </SnackbarProvider>,
    );
    const region = screen.getByRole('status');
    expect(region).toBeEmptyDOMElement();
    const trigger = screen.getByRole('button', { name: 'avisar Preferencias guardadas' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    expect(region).toHaveTextContent('Preferencias guardadas');
    expect(trigger).toHaveFocus();
    act(() => vi.advanceTimersByTime(1000));
    expect(region).toBeEmptyDOMElement();
  });

  it('el segundo mensaje espera al primero; duplicados consecutivos se agrupan', async () => {
    render(
      <SnackbarProvider durationMs={1000}>
        <Trigger message="A" />
        <Trigger message="B" />
      </SnackbarProvider>,
    );
    await userEvent.click(screen.getByText('avisar A'));
    await userEvent.click(screen.getByText('avisar A'));
    await userEvent.click(screen.getByText('avisar B'));
    expect(screen.getByRole('status')).toHaveTextContent('A');
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByRole('status')).toHaveTextContent('B');
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('se pausa con el puntero encima y se cierra con el botón', async () => {
    render(
      <SnackbarProvider durationMs={1000}>
        <Trigger message="Hola" />
      </SnackbarProvider>,
    );
    await userEvent.click(screen.getByText('avisar Hola'));
    await userEvent.hover(screen.getByText('Hola'));
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole('status')).toHaveTextContent('Hola');
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }));
    await waitFor(() => expect(screen.getByRole('status')).toBeEmptyDOMElement());
  });

  it.each([false, true])('con un modal abierto, el aviso vive dentro de él y luego vuelve (desmontar: %s)', async (unmount) => {
    function App({ open }: { open: boolean }) {
      return (
        <SnackbarProvider durationMs={1000}>
          <Trigger message="Hola" />
          {(open || !unmount) && (
            <Modal open={open} title="Título" cancelLabel="No" confirmLabel="Sí" onRequestClose={() => {}}>
              <Trigger message="Dentro" />
            </Modal>
          )}
        </SnackbarProvider>
      );
    }
    const { rerender } = render(<App open={false} />);
    const region = screen.getByRole('status');
    rerender(<App open />);
    const dialog = screen.getByRole('dialog');
    await waitFor(() => expect(dialog).toContainElement(region));
    await userEvent.click(screen.getByText('avisar Dentro'));
    expect(region).toHaveTextContent('Dentro');
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }));
    expect(region).toBeEmptyDOMElement();
    rerender(<App open={false} />);
    await waitFor(() => expect(region.closest('dialog')).toBeNull());
    expect(region).toBeInTheDocument();
    await userEvent.click(screen.getByText('avisar Hola'));
    expect(region).toHaveTextContent('Hola');
  });

  it('useSnackbar fuera del proveedor da un error claro', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Trigger message="x" />)).toThrow(/SnackbarProvider/);
  });
});
