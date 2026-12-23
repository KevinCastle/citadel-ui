import '@kevincastle/citadel-css';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Block, Button, IconButton, Modal, SnackbarProvider, Tooltip, useSnackbar } from '@kevincastle/citadel-react';

// Misma interfaz que vue.ts: las pruebas se ejecutan igual en los dos.
function Dialog({ title, open, onReason }: { title: string; open: boolean; onReason: (reason: string) => void }) {
  const { notify } = useSnackbar();
  return (
    <Modal open={open} title={title} cancelLabel="Cancelar" confirmLabel="Confirmar" onRequestClose={onReason}>
      <Button onClick={() => notify('Aviso', { durationMs: Infinity })}>Avisar</Button>
      <Tooltip text="Texto de ayuda">
        <Button>Con ayuda</Button>
      </Tooltip>
    </Modal>
  );
}

function App() {
  const [open, setOpen] = useState<'mounted' | 'conditional' | null>(null);
  const [reasons, setReasons] = useState<string[]>([]);
  const close = (reason: string) => {
    setReasons((r) => [...r, reason]);
    setOpen(null);
  };
  return (
    <>
      <h1>Pruebas</h1>
      <Button onClick={() => setOpen('mounted')}>Abrir montado</Button>
      <Button onClick={() => setOpen('conditional')}>Abrir condicional</Button>
      <Block title="Bloque" footer={<IconButton label="Icono en el pie">i</IconButton>}>
        <IconButton label="Icono en el cuerpo">i</IconButton>
      </Block>
      <p data-testid="reasons">{reasons.join(',')}</p>
      <Dialog title="Montado" open={open === 'mounted'} onReason={close} />
      {open === 'conditional' && <Dialog title="Condicional" open onReason={close} />}
    </>
  );
}

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <SnackbarProvider>
      <App />
    </SnackbarProvider>
  </StrictMode>,
);
