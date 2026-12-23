import { createTheme, isHex, SCALE_NAMES, STEPS, type ScaleName } from '@kevincastle/citadel-theme';
import { applyBrand, getBrand } from './site';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const fields = { primary: $<HTMLInputElement>('primary'), secondary: $<HTMLInputElement>('secondary'), neutral: $<HTMLInputElement>('neutral') };
const swatches = {
  primary: $<HTMLInputElement>('primary-swatch'),
  secondary: $<HTMLInputElement>('secondary-swatch'),
  neutral: $<HTMLInputElement>('neutral-swatch'),
};

// Temas fijos para la demostración por sección
$('theme-scoped').textContent =
  createTheme({ primary: '#C2410C', secondary: '#0F766E', selector: '[data-ds-theme="acme"]' }).css +
  createTheme({ primary: '#1D4ED8', secondary: '#BE185D', neutral: '#64748B', selector: '[data-ds-theme="globex"]' }).css;

function value(name: ScaleName): string | undefined {
  const v = fields[name].value.trim();
  return v === '' ? undefined : v;
}

function render() {
  const error = $('theme-error');
  const invalid = (Object.keys(fields) as ScaleName[]).filter((n) => value(n) && !isHex(value(n)!));
  for (const name of Object.keys(fields) as ScaleName[]) {
    fields[name].setAttribute('aria-invalid', String(invalid.includes(name)));
  }
  if (invalid.length) {
    error.hidden = false;
    error.textContent = `Color no válido en: ${invalid.join(', ')}. Usa hexadecimal, p. ej. #0057B8.`;
    return;
  }
  error.hidden = true;

  const theme = applyBrand({ primary: value('primary'), secondary: value('secondary'), neutral: value('neutral') });
  $('css').textContent = theme.css;

  // Escalas, marcando qué paso usa cada rol
  const usedBy = new Map<string, string[]>();
  const mark = (roles: typeof theme.roles, suffix: string) => {
    for (const [role, ref] of Object.entries(roles)) {
      if ('step' in ref) usedBy.set(`${ref.scale}-${ref.step}`, [...(usedBy.get(`${ref.scale}-${ref.step}`) ?? []), role + suffix]);
    }
  };
  mark(theme.roles, '');
  if (theme.dark) mark(theme.dark.roles, ' ☾');
  $('scales').innerHTML = SCALE_NAMES.map((name) => `
    <div class="theme__scale">
      <h3 class="theme__scale-name">${name}</h3>
      <ol class="theme__steps">
        ${STEPS.map((step) => {
          const roles = usedBy.get(`${name}-${step}`) ?? [];
          return `<li class="theme__step">
            <span class="theme__chip" style="background: var(--ds-${name}-${step})"></span>
            <span class="theme__step-label">${step}</span>
            <code class="theme__hex">${theme.scales[name][step]}</code>
            ${roles.length ? `<span class="theme__roles">${roles.join(', ')}</span>` : ''}
          </li>`;
        }).join('')}
      </ol>
    </div>`).join('');

  const rows = [
    ...theme.checks.map((c) => ({ ...c, mode: 'Claro' })),
    ...(theme.dark?.checks ?? []).map((c) => ({ ...c, mode: 'Oscuro' })),
  ];
  $('report').innerHTML = rows.map((c) => `
    <tr>
      <td>${c.mode}</td>
      <th scope="row">${c.pair}</th>
      <td>${c.ratio.toFixed(2)}:1</td>
      <td>${c.min}:1</td>
      <td><span class="ds-badge" data-tone="${c.pass ? 'positive' : 'attention'}">${c.pass ? 'Cumple' : 'No cumple'}</span></td>
    </tr>`).join('');
  const badge = $('report-badge');
  badge.dataset.tone = theme.ok ? 'positive' : 'attention';
  badge.textContent = theme.ok ? 'Todo cumple' : 'Revisar';
}

for (const name of Object.keys(fields) as ScaleName[]) {
  fields[name].addEventListener('input', render);
  swatches[name].addEventListener('input', () => {
    fields[name].value = swatches[name].value;
    render();
  });
}

document.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((button) => {
  button.addEventListener('click', () => {
    const [primary = '', secondary = ''] = button.dataset.preset!.split(',');
    fields.primary.value = primary;
    fields.secondary.value = secondary;
    fields.neutral.value = '';
    if (primary) swatches.primary.value = primary.toLowerCase();
    if (secondary) swatches.secondary.value = secondary.toLowerCase();
    render();
  });
});

// La marca elegida en la portada (o en una visita anterior) llega rellena
const saved = getBrand();
for (const name of Object.keys(fields) as ScaleName[]) {
  const color = saved[name];
  if (!color) continue;
  fields[name].value = color;
  swatches[name].value = color.toLowerCase();
}

render();
