// Portada. El CSS lo carga index.html (css-entry.css).
import { StrictMode, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import {
  Badge, Banner, Block, Button, CheckBox, IconButton, InputSelect, InputText, InputTextArea, Modal, RadioButton, RadioGroup,
  SnackbarProvider, Switch, Tooltip, useSnackbar,
} from '@kevcastles/citadel-react';
import { contrast, createTheme, SCALE_NAMES, STEPS, type RoleName, type SchemeRoles, type Theme } from '@kevcastles/citadel-theme';
import { MARK_PATH } from '../site-chrome';
import { COURT_FLOOR, OUTWORKS, RAVELINS, WALLS, starClip } from './fort';
import { DAYS, fakeRequest } from './pilot';
import { applyBrand, getBrand, getScheme, onSchemeChange, type Brand } from './site';
import { SNIPPETS } from './snippets';

const BRANDS: Array<{ name: string; primary: string; secondary?: string }> = [
  { name: 'Citadel', primary: '#175C50' },
  { name: 'Cobalto', primary: '#0B4FD6', secondary: '#C2185B' },
  { name: 'Ladrillo', primary: '#B4321F', secondary: '#1D4ED8' },
  { name: 'Ciruela', primary: '#6D2A7C', secondary: '#0F766E' },
  { name: 'Amarillo', primary: '#FFD400', secondary: '#6B21A8' },
];
const DEFAULT_COLOR = BRANDS[0]!.primary;

const sameColor = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const ratio = (value: number) => `${value.toFixed(1).replace('.', ',')}:1`;

function Icon({ d }: { d: string }) {
  return <svg viewBox="0 0 256 256" fill="currentColor"><path d={d} /></svg>;
}
// Phosphor (MIT)
const PLUS = 'M224,128a8,8,0,0,1-8,8H136v80a8,8,0,0,1-16,0V136H40a8,8,0,0,1,0-16h80V40a8,8,0,0,1,16,0v80h80A8,8,0,0,1,224,128Z';
const COPY = 'M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32ZM160,208H48V96H160Zm48-48H176V88a8,8,0,0,0-8-8H96V48H208Z';
const TRASH = 'M216,48H176V40a24,24,0,0,0-24-24H104A24,24,0,0,0,80,40v8H40a8,8,0,0,0,0,16h8V208a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V64h8a8,8,0,0,0,0-16ZM96,40a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96Zm96,168H64V64H192ZM112,104v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm48,0v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Z';
const PENCIL = 'M227.31,73.37,182.63,28.68a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H92.69A15.86,15.86,0,0,0,104,219.31L227.31,96a16,16,0,0,0,0-22.63ZM92.69,208H48V163.31l88-88L180.69,120ZM192,108.68,147.31,64l24-24L216,84.68Z';

/** Copia al portapapeles e informa del resultado, también si el navegador lo impide. */
function useCopy() {
  const { notify } = useSnackbar();
  return (text: string, done: string) =>
    navigator.clipboard.writeText(text).then(() => notify(done), () => notify('El navegador no permitió copiar'));
}

/* ---------- Portada ---------- */

function verdict(color: string, roles: SchemeRoles) {
  const { accent, 'on-accent': text } = roles.colors;
  const own = contrast(color, text);
  if (sameColor(color, accent)) return `El botón usa tu color exacto: ${ratio(own)} con su texto.`;
  return `Tal cual daría ${ratio(own)} con el texto del botón. El sistema usa ${accent.toUpperCase()} y llega a ${ratio(contrast(accent, text))}.`;
}

function Hero({ selected, brand, theme, onBrand }: { selected: Brand; brand: Brand; theme: Theme; onBrand: (brand: Brand, from?: HTMLElement | null) => void }) {
  const court = useRef<HTMLDivElement>(null);
  const copy = useCopy();
  const scheme = useSyncExternalStore(onSchemeChange, getScheme);
  const color = selected.primary ?? DEFAULT_COLOR;
  const preset = BRANDS.find((b) => sameColor(b.primary, color));
  const roles = scheme === 'dark' && theme.dark ? theme.dark : theme;
  const checks = [...theme.checks, ...(theme.dark?.checks ?? [])];
  const passed = checks.filter((c) => c.pass).length;

  return (
    <div className="band hero">
      <div className="hero__copy">
        <h1>Un sistema de diseño que aguanta cualquier marca</h1>
        <p>Catorce componentes accesibles para React, Vue, Astro y HTML. Elige un color: la página entera se repinta y el contraste se calcula de nuevo.</p>
        <div className="hero__links">
          <a className="hero__cta" href="#componentes">Ver componentes</a>
          <a href="#empezar">Cómo se usa</a>
        </div>
      </div>

      <div className="fort">
        <svg className="fort__plan" viewBox="-760 -760 1520 1520" aria-hidden="true">
          {OUTWORKS.map((d) => <path key={d} className="fort__line" d={d} pathLength={100} />)}
          <path className="fort__wall" d={RAVELINS} />
          <path className="fort__wall" d={WALLS} />
          <path className="fort__court" d={COURT_FLOOR} />
        </svg>
        <div className="fort__panel" ref={court}>
          <fieldset className="swatches">
            <legend>Elige tu marca</legend>
            {BRANDS.map((b) => (
              <label key={b.name} className="swatch" style={{ '--swatch': b.primary } as CSSProperties}>
                <input type="radio" name="brand" checked={preset === b} aria-label={b.name}
                  onChange={() => onBrand(b === BRANDS[0] ? {} : { primary: b.primary, secondary: b.secondary }, court.current)} />
              </label>
            ))}
          </fieldset>
          <label className="custom-color">
            <input type="color" value={color.toLowerCase()} onChange={(event) => onBrand({ primary: event.target.value })} />
            <span>{preset ? preset.name : 'Tu color'} <code>{color.toUpperCase()}</code></span>
          </label>
          <p className="fort__verdict" role="status">
            <strong>{passed} de {checks.length} contrastes cumplen.</strong> {verdict(brand.primary ?? DEFAULT_COLOR, roles)}
          </p>
          <Button emphasis="primary" icon={<Icon d={COPY} />} onClick={() => copy(theme.css, 'Tema copiado')}>Copiar tema CSS</Button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Componentes ---------- */

function Room({ name, use, area, children }: { name: string; use: string; area: string; children: ReactNode }) {
  return (
    <article className="room" style={{ '--area': area } as CSSProperties}>
      <header>
        <h3>{name}</h3>
        <p>{use}</p>
      </header>
      <div className="room__body">{children}</div>
    </article>
  );
}

function Plan() {
  const { notify } = useSnackbar();
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const [touched, setTouched] = useState(false);
  const [all, setAll] = useState<[boolean, boolean]>([true, false]);
  const [live, setLive] = useState(true);
  const [pending, setPending] = useState(false);
  const [discard, setDiscard] = useState(false);

  async function save() {
    setBusy(true);
    await fakeRequest(1400);
    setBusy(false);
    notify('Cambios publicados');
  }
  async function toggleLive(next: boolean) {
    setLive(next);
    setPending(true);
    await fakeRequest(600);
    setPending(false);
  }

  return (
    <section className="plan-section" id="componentes" aria-labelledby="componentes-t">
      <div className="section-head">
        <h2 id="componentes-t">Los catorce componentes</h2>
        <p>Todos funcionan aquí mismo. Escribe, pulsa y recorre la página con el tabulador.</p>
      </div>
      <div className="plan">
        <Room area="button" name="Button" use="Cuatro niveles de énfasis. Ocupado conserva el texto y el ancho.">
          <div className="row">
            <Button emphasis="primary" busy={busy} onClick={save}>Publicar</Button>
            <Button>Vista previa</Button>
            <Button emphasis="quiet">Cancelar</Button>
            <Button emphasis="critical">Borrar</Button>
          </div>
          <div className="row">
            <Button size="sm" emphasis="primary" icon={<Icon d={PLUS} />}>Nueva entrada</Button>
            <Button size="sm">Duplicar</Button>
            <Button size="sm" disabled>Archivar</Button>
          </div>
        </Room>
        <Room area="block" name="Block" use="Agrupa contenido relacionado bajo un título.">
          <Block title="Taller de dibujo" headingLevel={4} footer={<Button size="sm">Abrir espacio</Button>}>
            <p className="flush">El próximo resumen sale el viernes a las 8:00.</p>
          </Block>
        </Room>
        <Room area="icon" name="IconButton" use="Solo icono, con nombre obligatorio.">
          <div className="row">
            <IconButton label="Editar" emphasis="secondary"><Icon d={PENCIL} /></IconButton>
            <IconButton label="Copiar"><Icon d={COPY} /></IconButton>
            <IconButton label="Borrar" emphasis="critical"><Icon d={TRASH} /></IconButton>
          </div>
        </Room>
        <Room area="badge" name="Badge" use="Un estado breve, sin interacción.">
          <div className="row">
            <Badge tone="positive">Guardado</Badge>
            <Badge tone="attention">Sin guardar</Badge>
            <Badge>Borrador</Badge>
          </div>
        </Room>
        <Room area="text" name="InputText" use="Etiqueta, ayuda y error siempre conectados al campo.">
          <InputText label="Nombre del espacio" required value={name} onValueChange={setName} onBlur={() => setTouched(true)}
            hint="Aparece como título del resumen." error={touched && !name.trim() ? 'Escribe un nombre para tu espacio' : undefined} />
        </Room>
        <Room area="area" name="InputTextArea" use="Texto largo. Crece en vertical sin perder nada.">
          <InputTextArea label="Nota para el resumen" hint="Puedes escribir una idea por línea." />
        </Room>
        <Room area="select" name="InputSelect" use="El menú nativo del sistema, con tu aspecto.">
          <InputSelect label="Día de entrega" options={DAYS} defaultValue="fri" />
        </Room>
        <Room area="check" name="CheckBox" use="Opciones independientes, con estado mixto.">
          <div>
            <CheckBox label="Todo el resumen" checked={all[0] && all[1]} mixed={all[0] !== all[1]} onCheckedChange={(v) => setAll([v, v])} />
            <div className="nested">
              <CheckBox label="Tareas terminadas" checked={all[0]} onCheckedChange={(v) => setAll([v, all[1]])} />
              <CheckBox label="Comentarios" checked={all[1]} onCheckedChange={(v) => setAll([all[0], v])} />
            </div>
          </div>
        </Room>
        <Room area="radio" name="RadioButton" use="Una sola opción entre pocas.">
          <RadioGroup legend="Extensión del resumen" defaultValue="brief">
            <RadioButton value="brief" label="Breve" />
            <RadioButton value="detailed" label="Detallada" />
          </RadioGroup>
        </Room>
        <Room area="switch" name="Switch" use="Un cambio inmediato que la aplicación confirma.">
          <Switch label="Vista previa en vivo" on={live} pending={pending} onRequestChange={toggleLive} />
        </Room>
        <Room area="banner" name="Banner" use="Información que se queda en la página y afecta al siguiente paso.">
          <Banner tone="error" message="No se guardaron los cambios. Tu borrador sigue aquí." action={{ label: 'Reintentar', run: () => fakeRequest(1200) }} />
          <Banner tone="info" message="El resumen se envía cada viernes." />
        </Room>
        <Room area="tooltip" name="Tooltip" use="Una aclaración corta, con ratón o teclado.">
          <div className="row">
            <span>Zona horaria</span>
            <Tooltip text="Se usa la del espacio, no la de tu dispositivo.">
              <button type="button" className="ds-help-button" aria-label="Ayuda sobre la zona horaria">?</button>
            </Tooltip>
          </div>
        </Room>
        <Room area="modal" name="Modal" use="Detiene el flujo para una decisión. Atrapa el foco y lo devuelve al cerrar.">
          <div className="row"><Button onClick={() => setDiscard(true)}>Descartar cambios</Button></div>
        </Room>
        <Room area="snackbar" name="Snackbar" use="Confirma lo que acaba de pasar sin robar el foco.">
          <div className="row"><Button onClick={() => notify('Preferencias guardadas')}>Guardar preferencias</Button></div>
        </Room>
      </div>
      <Modal open={discard} title="¿Descartar los cambios?" cancelLabel="Seguir editando" confirmLabel="Descartar" confirmEmphasis="critical"
        onRequestClose={(reason) => {
          setDiscard(false);
          if (reason === 'confirm') notify('Cambios descartados');
        }}>
        <p>Se recuperará la última versión guardada.</p>
      </Modal>
    </section>
  );
}

/* ---------- Tema ---------- */

const SCALE_LABELS = { primary: 'Primaria', secondary: 'Secundaria', neutral: 'Neutra' };
const PAIR_LABELS: Record<string, string> = {
  'ink / surface': 'Texto sobre superficie',
  'ink / canvas': 'Texto sobre fondo',
  'muted / surface': 'Ayuda sobre superficie',
  'muted / canvas': 'Ayuda sobre fondo',
  'line / surface': 'Borde de un campo',
  'on-accent / accent': 'Texto del botón principal',
  'on-accent / accent-hover': 'El mismo botón, con el puntero encima',
  'accent / surface': 'Texto del botón secundario',
  'focus / surface': 'Foco sobre superficie',
  'focus / canvas': 'Foco sobre fondo',
};

function Scales({ theme }: { theme: Theme }) {
  return (
    <div className="scales">
      {SCALE_NAMES.map((scale) => (
        <div key={scale} className="scale">
          <h3>{SCALE_LABELS[scale]}</h3>
          <ol>
            {STEPS.map((step) => {
              const color = theme.scales[scale][step];
              return (
                <li key={step} style={{ background: color, color: contrast(color, '#ffffff') >= 4.5 ? '#ffffff' : '#000000' }}>
                  <span>{step}</span>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </div>
  );
}

function Half({ scheme, roles }: { scheme: 'light' | 'dark'; roles: SchemeRoles }) {
  const [on, setOn] = useState(true);
  return (
    <div className="half" data-ds-scheme={scheme}>
      <div className="half__inner">
        <h3>{scheme === 'light' ? 'Claro' : 'Oscuro'}</h3>
        <Block title="Preferencias" headingLevel={4} footer={<><Button emphasis="primary">Guardar</Button><Button>Descartar</Button></>}>
          <InputText label="Nombre del espacio" defaultValue="Taller de dibujo" />
          <Switch label="Avisarme cada viernes" on={on} onRequestChange={setOn} />
        </Block>
        <ul className="checks">
          {roles.checks.map((check) => {
            const [fg, bg] = check.pair.split(' / ') as [RoleName, RoleName];
            return (
              <li key={check.pair}>
                <span className="checks__sample" aria-hidden="true"
                  style={{ background: roles.colors[bg], '--fg': roles.colors[fg] } as CSSProperties} />
                <span>{PAIR_LABELS[check.pair] ?? check.pair}</span>
                <strong>{ratio(check.ratio)}{!check.pass && ' (no cumple)'}</strong>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function Colors({ theme }: { theme: Theme }) {
  return (
    <section aria-labelledby="color-t">
      <div className="section-head">
        <h2 id="color-t">Tú das el color, el sistema los tonos</h2>
        <p>Cada color de marca genera una escala de once pasos. Los componentes nunca eligen un paso: piden un papel, como «texto» o «acción», y el sistema busca el paso que se lee bien. <a href="./tema.html">Prueba con tus colores</a>.</p>
      </div>
      <Scales theme={theme} />
      <div className="halves">
        <Half scheme="light" roles={theme} />
        {theme.dark && <Half scheme="dark" roles={theme.dark} />}
      </div>
    </section>
  );
}

/* ---------- Uso ---------- */

function Start() {
  const [current, setCurrent] = useState(0);
  const copy = useCopy();
  const snippet = SNIPPETS[current]!;
  return (
    <section className="start" id="empezar" aria-labelledby="empezar-t">
      <div className="start__copy">
        <h2 id="empezar-t">El mismo formulario en cualquier stack</h2>
        <p>Todos comparten una hoja de estilos y las mismas clases. Lo estático funciona sin JavaScript.</p>
        <div className="row" role="group" aria-label="Tecnología">
          {SNIPPETS.map((s, i) => (
            <Button key={s.name} emphasis={i === current ? 'primary' : 'secondary'} aria-pressed={i === current} onClick={() => setCurrent(i)}>{s.name}</Button>
          ))}
        </div>
        <div className="install">
          <code>{snippet.install}</code>
          <IconButton size="sm" label="Copiar el comando de instalación" onClick={() => copy(snippet.install, 'Comando copiado')}><Icon d={COPY} /></IconButton>
        </div>
        <p className="start__note"><a href={snippet.page}>Abrir la demo de {snippet.demo}</a></p>
      </div>
      <div className="code" data-ds-scheme="dark">
        <div className="code__bar">
          <span>{snippet.file}</span>
          <Button size="sm" emphasis="quiet" icon={<Icon d={COPY} />} onClick={() => copy(snippet.code, 'Código copiado')}>Copiar código</Button>
        </div>
        <pre tabIndex={0} role="region" aria-label={`Ejemplo en ${snippet.name}`}><code>{snippet.code}</code></pre>
      </div>
    </section>
  );
}

function Home() {
  // `selected` responde al instante; `brand` y `theme` cambian juntos cuando empieza el repintado
  const [selected, setSelected] = useState<Brand>(getBrand);
  const [brand, setBrand] = useState<Brand>(selected);
  const [theme, setTheme] = useState(() => createTheme(brand));

  function changeBrand(next: Brand, from?: HTMLElement | null) {
    setSelected(next);
    const update = () => flushSync(() => {
      setBrand(next);
      setTheme(applyBrand(next));
    });
    // El repintado crece desde el patio con la forma de la ciudadela. Al arrastrar en el selector
    // de color (sin `from`) o con movimiento reducido, el cambio es inmediato.
    if (!from || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return update();
    const box = from.getBoundingClientRect();
    const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) / 0.6;
    document.startViewTransition(update).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [starClip(x, y, 0), starClip(x, y, reach)] },
        { duration: 700, easing: 'cubic-bezier(.6, 0, .3, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    }, () => {}); // transición omitida (p. ej. pestaña oculta): el cambio ya se aplicó
  }

  return (
    <>
      <main>
        <Hero selected={selected} brand={brand} theme={theme} onBrand={changeBrand} />
        <Plan />
        <Colors theme={theme} />
        <Start />
      </main>
      <footer className="band site-footer">
        <p className="site-footer__logo"><svg viewBox="0 0 64 64" aria-hidden="true"><path d={MARK_PATH} /></svg>Citadel</p>
        <p>Código con licencia MIT. Iconos de Phosphor y tipografía Grenze en esta demo.</p>
      </footer>
    </>
  );
}

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <SnackbarProvider>
      <Home />
    </SnackbarProvider>
  </StrictMode>,
);
