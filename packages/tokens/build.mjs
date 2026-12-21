import { readFile, writeFile } from 'node:fs/promises';
import StyleDictionary from 'style-dictionary';
import { STATUS_COLORS, createTheme, roleDeclarations, schemeDeclarations } from '@kevincastle/citadel-theme';

const sd = new StyleDictionary({
  source: ['src/**/*.json'],
  usesDtcg: true,
  log: { verbosity: 'default', warnings: 'error' },
  platforms: {
    css: {
      transformGroup: 'css',
      prefix: 'ds',
      buildPath: 'dist/',
      files: [{
        destination: 'tokens.css',
        format: 'css/variables',
        options: { outputReferences: true, selector: ':root' },
      }],
    },
    js: {
      transformGroup: 'js',
      buildPath: 'dist/',
      files: [
        { destination: 'tokens.js', format: 'javascript/es6' },
        { destination: 'tokens.d.ts', format: 'typescript/es6-declarations' },
      ],
    },
    json: {
      transformGroup: 'web',
      buildPath: 'dist/',
      files: [{ destination: 'tokens.json', format: 'json/nested' }],
    },
  },
});

await sd.cleanAllPlatforms();
await sd.buildAllPlatforms();

// Tres bloques:
// - :root: escalas y demás tokens.
// - :root y [data-ds-theme]: valor de cada rol por modo (--ds-light-*, --ds-dark-*), para que una sección
//   con su propio tema los recalcule desde sus escalas (var() se resuelve donde se declara).
// - además, [data-ds-scheme]: los roles, light-dark(var(--ds-light-*), var(--ds-dark-*)). El modo lo decide
//   color-scheme (ver @kevincastle/citadel-css, base.css). Declararlos también donde cambia el modo es
//   necesario cuando un minificador sustituye light-dark() por variables (ver roleDeclarations).
//   Los valores por modo no van aquí: devolverían la sección al tema por defecto.
// Los valores claros salen de color.json (Style Dictionary) y los oscuros de @kevincastle/citadel-theme con las
// escalas por defecto; una prueba de @kevincastle/citadel-theme vigila que ambos coincidan con createTheme().
const ROLE = /^\s*--ds-color-/;
const raw = await readFile('dist/tokens.css', 'utf8');
const body = raw.slice(raw.indexOf('{') + 1, raw.lastIndexOf('}')).split('\n').filter((l) => l.trim());
const header = raw.slice(0, raw.indexOf(':root'));

const theme = createTheme();
// la parte clara se conserva tal como la emite Style Dictionary (referencias incluidas)
const lightValues = body.filter((l) => ROLE.test(l)).map((l) => {
  const [, name, value] = l.match(/--ds-color-([\w-]+):\s*([^;]+);/);
  return `  --ds-light-${name}: ${value};`;
});
const darkValues = schemeDeclarations(theme.roles, theme.dark.roles).filter((l) => l.startsWith('  --ds-dark-'));

const rule = (selectors, lines) => `${selectors.join(',\n')} {\n${lines.join('\n')}\n}\n`;
await writeFile('dist/tokens.css', header + [
  rule([':root'], body.filter((l) => !ROLE.test(l))),
  rule([':root', '[data-ds-theme]'], [...lightValues, ...darkValues]),
  rule([':root', '[data-ds-theme]', '[data-ds-scheme]'], roleDeclarations()),
].join('\n'));

// Valores finales del modo oscuro, para pruebas y para quien los necesite fuera de CSS.
await writeFile('dist/tokens-dark.json', JSON.stringify({ color: { ...theme.dark.colors, ...STATUS_COLORS.dark } }, null, 2) + '\n');
