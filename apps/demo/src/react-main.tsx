// El CSS lo carga react.html (css-entry.css), para que la página no parpadee sin estilos.
import { StrictMode, useRef, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Badge, Banner, Block, Button, CheckBox, InputSelect, InputText, InputTextArea, Modal, RadioButton, RadioGroup,
  SnackbarProvider, Switch, Tooltip, useSnackbar,
} from '@kevincastle/citadel-react';
import { DAYS, INITIAL, fakeRequest, same, type Prefs } from './pilot';

function App() {
  const { notify } = useSnackbar();
  const [saved, setSaved] = useState<Prefs>(INITIAL);
  const [draft, setDraft] = useState<Prefs>(INITIAL);
  const [nameError, setNameError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [failSave, setFailSave] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [preview, setPreview] = useState(false);
  const [previewPending, setPreviewPending] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const [failPreview, setFailPreview] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const saveRef = useRef<HTMLButtonElement>(null);

  const dirty = !same(draft, saved);
  const set = <K extends keyof Prefs>(key: K) => (value: Prefs[K]) => setDraft((d) => ({ ...d, [key]: value }));

  async function save() {
    setBusy(true);
    try {
      await fakeRequest(1200, failSave);
      setSaved(draft);
      setSaveFailed(false);
      notify('Preferencias guardadas');
    } catch {
      setSaveFailed(true); // el borrador queda intacto
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!draft.name.trim()) {
      setNameError('Escribe un nombre para tu espacio');
      nameRef.current?.focus();
      return;
    }
    setNameError(undefined);
    void save();
  }

  async function requestPreview(next: boolean) {
    setPreview(next);
    setPreviewPending(true);
    try {
      await fakeRequest(700, failPreview);
      setPreviewError(false);
    } catch {
      setPreview(!next);
      setPreviewError(true);
    } finally {
      setPreviewPending(false);
    }
  }

  return (
    <>
      <p>
        Estado: <Badge tone={dirty ? 'attention' : 'positive'}>{dirty ? 'Sin guardar' : 'Guardado'}</Badge>
      </p>
      {saveFailed && (
        <Banner
          tone="error"
          announce="assertive"
          message="No se guardaron los cambios. Tu borrador sigue aquí."
          action={{ label: 'Reintentar', run: save }}
          restoreFocusTo={() => saveRef.current}
        />
      )}
      <form onSubmit={onSubmit} noValidate>
        <Block
          title="Contenido del resumen"
          footer={
            <>
              <Button ref={saveRef} type="submit" emphasis="primary" busy={busy}>Guardar preferencias</Button>
              <Button onClick={() => setConfirmDiscard(true)} disabled={!dirty}>Descartar cambios</Button>
            </>
          }
        >
          <InputText ref={nameRef} label="Nombre del espacio" required value={draft.name} onValueChange={set('name')}
            hint="Aparece como título del resumen de cada viernes." error={nameError} />
          <InputTextArea label="Nota para el resumen" value={draft.note} onValueChange={set('note')}
            hint="Puedes escribir una idea por línea." />
          <InputSelect label="Día de entrega" options={DAYS} value={draft.day} onValueChange={set('day')}
            hint="El resumen llega a las 8:00."
            labelAction={
              <Tooltip text="Se usa la zona horaria del espacio, no la de tu dispositivo.">
                <button type="button" className="ds-help-button" aria-label="Ayuda sobre el día de entrega">?</button>
              </Tooltip>
            } />
          <RadioGroup legend="Extensión del resumen" value={draft.length} onValueChange={set('length')}>
            <RadioButton value="brief" label="Breve" />
            <RadioButton value="detailed" label="Detallada" />
          </RadioGroup>
          <CheckBox label="Incluir tareas terminadas" checked={draft.includeDone} onCheckedChange={set('includeDone')} />
        </Block>
      </form>
      <Block title="Fuera del formulario">
        <Switch label="Vista previa en vivo" on={preview} pending={previewPending} onRequestChange={requestPreview} />
        {previewError && <Banner tone="warning" announce="polite" message="No se pudo cambiar la vista previa. Se mantiene el valor anterior." />}
      </Block>
      <Block title="Simulación">
        <CheckBox label="Simular fallo al guardar" checked={failSave} onCheckedChange={setFailSave} />
        <CheckBox label="Simular fallo al cambiar la vista previa" checked={failPreview} onCheckedChange={setFailPreview} />
      </Block>
      <Modal
        open={confirmDiscard}
        title="¿Descartar los cambios?"
        cancelLabel="Seguir editando"
        confirmLabel="Descartar"
        confirmEmphasis="critical"
        returnFocus={() => nameRef.current}
        onRequestClose={(reason) => {
          setConfirmDiscard(false);
          if (reason === 'confirm') {
            setDraft(saved);
            setNameError(undefined);
          }
        }}
      >
        <p>Se recuperará la última versión guardada. La vista previa en vivo no cambia.</p>
      </Modal>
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
