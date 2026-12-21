import { vi } from 'vitest';
import { createSnackbarQueue } from '../src';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('createSnackbarQueue', () => {
  it('muestra un aviso cada vez; el segundo espera al primero', () => {
    const q = createSnackbarQueue({ durationMs: 1000 });
    q.notify('Uno');
    q.notify('Dos');
    expect(q.getState()).toMatchObject({ current: { message: 'Uno' }, queued: 1 });
    vi.advanceTimersByTime(1000);
    expect(q.getState()).toMatchObject({ current: { message: 'Dos' }, queued: 0 });
    vi.advanceTimersByTime(1000);
    expect(q.getState().current).toBeNull();
  });

  it('agrupa duplicados consecutivos y reinicia el plazo del visible', () => {
    const q = createSnackbarQueue({ durationMs: 1000 });
    const a = q.notify('Guardado');
    vi.advanceTimersByTime(800);
    expect(q.notify('Guardado')).toBe(a);
    vi.advanceTimersByTime(800);
    expect(q.getState().current?.message).toBe('Guardado');
    expect(q.getState().queued).toBe(0);
    vi.advanceTimersByTime(200);
    expect(q.getState().current).toBeNull();
  });

  it('pausa y reanuda con el tiempo restante', () => {
    const q = createSnackbarQueue({ durationMs: 1000 });
    q.notify('Hola');
    vi.advanceTimersByTime(600);
    q.pause();
    vi.advanceTimersByTime(5000);
    expect(q.getState().current?.message).toBe('Hola');
    q.resume();
    vi.advanceTimersByTime(399);
    expect(q.getState().current?.message).toBe('Hola');
    vi.advanceTimersByTime(1);
    expect(q.getState().current).toBeNull();
  });

  it('dismiss cierra el visible o quita uno de la cola', () => {
    const q = createSnackbarQueue();
    const a = q.notify('A');
    const b = q.notify('B');
    q.notify('C');
    q.dismiss(b);
    expect(q.getState().queued).toBe(1);
    q.dismiss(a);
    expect(q.getState().current?.message).toBe('C');
  });

  it('una opción undefined conserva el valor por defecto', () => {
    const q = createSnackbarQueue({ durationMs: 1000 });
    q.notify('A', { durationMs: undefined, dismissible: undefined });
    expect(q.getState().current).toMatchObject({ durationMs: 1000, dismissible: true });
    vi.advanceTimersByTime(999);
    expect(q.getState().current?.message).toBe('A');
    vi.advanceTimersByTime(1);
    expect(q.getState().current).toBeNull();
  });

  it('Infinity permanece hasta cerrarlo, también tras una pausa; un plazo enorme no se dispara al instante', () => {
    const q = createSnackbarQueue();
    const id = q.notify('Fijo', { durationMs: Infinity });
    q.notify('Largo', { durationMs: 2 ** 40 });
    q.pause();
    q.resume();
    vi.advanceTimersByTime(60 * 60 * 1000);
    expect(q.getState().current?.message).toBe('Fijo');
    q.dismiss(id);
    vi.advanceTimersByTime(60 * 60 * 1000);
    expect(q.getState().current?.message).toBe('Largo');
  });

  it('notifica a los suscriptores', () => {
    const q = createSnackbarQueue();
    const listener = vi.fn();
    const off = q.subscribe(listener);
    q.notify('A');
    expect(listener).toHaveBeenLastCalledWith({ current: expect.objectContaining({ message: 'A' }), queued: 0 });
    off();
    q.notify('B');
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
