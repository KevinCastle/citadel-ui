import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTheme, type RoleName, type Theme } from '@kevincastle/citadel-theme';
import { expect, test } from '@playwright/test';
import { build } from 'vite';

// Los modos y temas anidados deben verse igual con el CSS publicado y con el que compila Vite con su
// objetivo por defecto, que sustituye light-dark() por variables. Se compila aparte, sin la
// configuración de la demo, para que un `cssTarget` propio no oculte un fallo de la librería.

const cssFile = fileURLToPath(new URL('../../../packages/css/dist/index.css', import.meta.url));

const base = createTheme();
// #FFD100 elige pasos distintos de los del tema por defecto: detecta roles tomados del tema equivocado
const acme = createTheme({ primary: '#FFD100', secondary: '#0F766E', selector: '[data-ds-theme="acme"]' });
const globex = createTheme({ primary: '#1D4ED8', secondary: '#BE185D', neutral: '#64748B', selector: '.globex' });
const lightOnly = createTheme({ primary: '#C2410C', schemes: 'light', selector: '[data-ds-theme="claro"]' });
const brand = createTheme({ primary: '#FFD100', neutral: '#64748B' });

const ROLES: RoleName[] = ['canvas', 'surface', 'ink', 'accent', 'on-accent', 'focus'];
const colors = (theme: Theme, mode: 'light' | 'dark') => {
  const all = mode === 'dark' ? theme.dark!.colors : theme.colors;
  return ROLES.map((role) => all[role].toLowerCase());
};

const DARK = 'data-ds-scheme="dark"';
const LIGHT = 'data-ds-scheme="light"';
const ACME = 'data-ds-theme="acme"';
const GLOBEX = 'class="globex"';

/** Cada caso: contenedores de fuera adentro, el primero es <html>. */
const cases: Array<[name: string, containers: string[], expected: string[]]> = [
  ['página clara', [LIGHT], colors(base, 'light')],
  ['sección oscura en página clara', [LIGHT, DARK], colors(base, 'dark')],
  ['sección clara en página oscura', [DARK, LIGHT], colors(base, 'light')],
  ['modos alternados', [LIGHT, DARK, LIGHT, DARK], colors(base, 'dark')],
  ['tema y modo en el mismo elemento', [LIGHT, `${ACME} ${DARK}`], colors(acme, 'dark')],
  ['modo dentro de un tema', [LIGHT, ACME, DARK], colors(acme, 'dark')],
  ['tema dentro de un modo', [LIGHT, DARK, ACME], colors(acme, 'dark')],
  ['modo dentro de un tema con selector de clase', [LIGHT, GLOBEX, DARK], colors(globex, 'dark')],
  ['gana el tema más cercano: globex en acme', [LIGHT, ACME, GLOBEX, DARK], colors(globex, 'dark')],
  ['gana el tema más cercano: acme en globex', [LIGHT, GLOBEX, ACME, DARK], colors(acme, 'dark')],
  ['modo, tema, modo', [LIGHT, DARK, ACME, LIGHT], colors(acme, 'light')],
  ['un tema solo claro no cambia con el modo', [DARK, 'data-ds-theme="claro"', DARK], colors(lightOnly, 'light')],
];

const scoped = [acme, globex, lightOnly].map((theme) => theme.css).join('\n');

const page = (css: string, [html = '', ...containers]: string[]) =>
  `<!doctype html><html ${html}><head><style>${css}</style></head><body>${
    containers.map((attrs) => `<div ${attrs}>`).join('')}<p></p>${'</div>'.repeat(containers.length)}</body></html>`;

/** Color final (hex) de cada rol, tal como lo resuelve el navegador en el <p>. */
const resolveRoles = (roles: string[]) => {
  const el = document.querySelector('p')!;
  return roles.map((role) => {
    el.style.color = `var(--ds-color-${role})`;
    const channels = getComputedStyle(el).color.match(/\d+/g)!.slice(0, 3);
    return `#${channels.map((n) => Number(n).toString(16).padStart(2, '0')).join('')}`;
  });
};

async function compileWithVite(dir: string, source: string): Promise<string> {
  await mkdir(dir, { recursive: true });
  const input = join(dir, 'entry.css');
  await writeFile(input, source);
  const result = await build({ configFile: false, root: dir, logLevel: 'error', build: { write: false, rollupOptions: { input } } });
  const files = [result].flat().flatMap((r) => ('output' in r ? r.output : []));
  const css = files.find((file) => file.type === 'asset' && file.fileName.endsWith('.css'));
  if (css?.type !== 'asset') throw new Error('Vite no emitió CSS');
  return String(css.source);
}

for (const compiled of [false, true]) {
  test.describe(compiled ? 'CSS compilado por Vite con el objetivo por defecto' : 'CSS publicado', () => {
    const load = async (dir: string, themes: string) => {
      const source = `${await readFile(cssFile, 'utf8')}\n${themes}`;
      return compiled ? compileWithVite(dir, source) : source;
    };

    test('modos y temas anidados', async ({ page: tab }, info) => {
      const css = await load(info.outputPath('css'), scoped);
      for (const [name, containers, expected] of cases) {
        await tab.setContent(page(css, containers));
        expect.soft(await tab.evaluate(resolveRoles, ROLES), name).toEqual(expected);
      }
    });

    test('tema propio en :root', async ({ page: tab }, info) => {
      const css = await load(info.outputPath('css'), brand.css);
      await tab.setContent(page(css, [LIGHT, DARK]));
      expect.soft(await tab.evaluate(resolveRoles, ROLES)).toEqual(colors(brand, 'dark'));
      await tab.setContent(page(css, [DARK, LIGHT]));
      expect.soft(await tab.evaluate(resolveRoles, ROLES)).toEqual(colors(brand, 'light'));
    });

    test('sin forzar el modo, sigue al sistema', async ({ page: tab }, info) => {
      const css = await load(info.outputPath('css'), scoped);
      for (const colorScheme of ['light', 'dark'] as const) {
        await tab.emulateMedia({ colorScheme });
        await tab.setContent(page(css, ['']));
        expect(await tab.evaluate(resolveRoles, ROLES), colorScheme).toEqual(colors(base, colorScheme));
      }
    });
  });
}
