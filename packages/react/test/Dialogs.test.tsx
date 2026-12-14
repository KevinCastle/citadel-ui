import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { fireEvent } from '@testing-library/react';
import { useState } from 'react';
import { vi } from 'vitest';
import { Button, InputText, Modal, Tooltip, type ModalCloseReason } from '../src';

function DiscardFlow({ onReason, removeTriggerOnConfirm = false, disableTriggerOnConfirm = false }: { onReason?: (r: ModalCloseReason) => void; removeTriggerOnConfirm?: boolean; disableTriggerOnConfirm?: boolean }) {
  const [open, setOpen] = useState(false);
  const [showTrigger, setShowTrigger] = useState(true);
  const [triggerDisabled, setTriggerDisabled] = useState(false);
  return (
    <>
      <InputText label="Nota" />
      {showTrigger && <Button disabled={triggerDisabled} onClick={() => setOpen(true)}>Descartar cambios</Button>}
      <Modal
        open={open}
        title="¿Descartar los cambios?"
        cancelLabel="Seguir editando"
        confirmLabel="Descartar"
        returnFocus={() => document.querySelector<HTMLElement>('input')}
        onRequestClose={(reason) => {
          onReason?.(reason);
          setOpen(false);
          if (reason === 'confirm' && removeTriggerOnConfirm) setShowTrigger(false);
          if (reason === 'confirm' && disableTriggerOnConfirm) setTriggerDisabled(true);
        }}
      >
        Se perderá lo que no hayas guardado.
      </Modal>
    </>
  );
}

describe('Modal', () => {
  it('al abrir: diálogo con nombre y descripción, foco en la acción segura', async () => {
    render(<DiscardFlow />);
    await userEvent.click(screen.getByRole('button', { name: 'Descartar cambios' }));
    const dialog = screen.getByRole('dialog', { name: '¿Descartar los cambios?' });
    expect(dialog).toHaveAttribute('open');
    expect(dialog).toHaveAccessibleDescription('Se perderá lo que no hayas guardado.');
    expect(screen.getByRole('button', { name: 'Seguir editando' })).toHaveFocus();
  });

  it('Escape informa "escape" y devuelve el foco al disparador', async () => {
    const onReason = vi.fn();
    render(<DiscardFlow onReason={onReason} />);
    const trigger = screen.getByRole('button', { name: 'Descartar cambios' });
    await userEvent.click(trigger);
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
    expect(onReason).toHaveBeenCalledWith('escape');
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('confirmar informa "confirm"; si el disparador desaparece, el foco va a returnFocus', async () => {
    const onReason = vi.fn();
    render(<DiscardFlow onReason={onReason} removeTriggerOnConfirm />);
    await userEvent.click(screen.getByRole('button', { name: 'Descartar cambios' }));
    await userEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(onReason).toHaveBeenCalledWith('confirm');
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Nota' })).toHaveFocus());
  });

  it('si el disparador queda deshabilitado, el foco va a returnFocus (no se pierde en body)', async () => {
    render(<DiscardFlow disableTriggerOnConfirm />);
    await userEvent.click(screen.getByRole('button', { name: 'Descartar cambios' }));
    await userEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Nota' })).toHaveFocus());
  });

  it('cancelar informa "cancel"', async () => {
    const onReason = vi.fn();
    render(<DiscardFlow onReason={onReason} />);
    await userEvent.click(screen.getByRole('button', { name: 'Descartar cambios' }));
    await userEvent.click(screen.getByRole('button', { name: 'Seguir editando' }));
    expect(onReason).toHaveBeenCalledWith('cancel');
  });
});

describe('Tooltip', () => {
  it('se abre con el foco del teclado y lo describe sin borrar descripciones previas', async () => {
    render(
      <>
        <p id="previa">Descripción previa</p>
        <Tooltip text="Se usa la zona horaria del espacio.">
          <button type="button" aria-label="Ayuda sobre el día" aria-describedby="previa">?</button>
        </Tooltip>
      </>,
    );
    const trigger = screen.getByRole('button', { name: 'Ayuda sobre el día' });
    await userEvent.tab();
    expect(trigger).toHaveFocus();
    const tip = await screen.findByRole('tooltip');
    expect(tip).toHaveTextContent('Se usa la zona horaria del espacio.');
    expect(trigger.getAttribute('aria-describedby')).toContain('previa');
    expect(trigger.getAttribute('aria-describedby')).toContain(tip.id);
  });

  it('Escape lo cierra y el foco sigue en el disparador', async () => {
    render(
      <Tooltip text="Ayuda">
        <button type="button">?</button>
      </Tooltip>,
    );
    const trigger = screen.getByRole('button', { name: '?' });
    await userEvent.tab();
    await screen.findByRole('tooltip');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });
});
