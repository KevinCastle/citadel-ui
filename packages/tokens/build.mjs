import { readFile, writeFile } from 'node:fs/promises';
import StyleDictionary from 'style-dictionary';
import { STATUS_COLORS, createTheme, roleDeclarations } from '@kevincastle/citadel-theme';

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

// Escalas y demás tokens en :root. Los roles van en :root y [data-ds-theme] (para que una sección con
// su propio tema recalcule los roles desde sus escalas; var() se resuelve donde se declara), cada uno
// como light-dark(claro, oscuro): el modo lo decide color-scheme (ver @kevincastle/citadel-css, base.css).
// Los valores claros salen de color.json (Style Dictionary) y los oscuros de @kevincastle/citadel-theme con las
// escalas por defecto; una prueba de @kevincastle/citadel-theme vigila que ambos coincidan con createTheme().
const ROLE = /^\s*--ds-color-/;
const raw = await readFile('dist/tokens.css', 'utf8');
const body = raw.slice(raw.indexOf('{') + 1, raw.lastIndexOf('}')).split('\n').filter((l) => l.trim());
const header = raw.slice(0, raw.indexOf(':root'));

const theme = createTheme();
const lightRole = Object.fromEntries(body.filter((l) => ROLE.test(l)).map((l) => {
  const [, name, value] = l.match(/--ds-color-([\w-]+):\s*([^;]+);/);
  return [name, value];
}));
const roles = roleDeclarations(theme.roles, theme.dark.roles, true).map((line) => {
  // conserva la parte clara tal como la emite Style Dictionary (referencias incluidas)
  const [, name, dark] = line.match(/--ds-color-([\w-]+): light-dark\(.+?, (.+)\);$/);
  return `  --ds-color-${name}: light-dark(${lightRole[name]}, ${dark});`;
});

await writeFile(
  'dist/tokens.css',
  `${header}:root {\n${body.filter((l) => !ROLE.test(l)).join('\n')}\n}\n\n:root,\n[data-ds-theme] {\n${roles.join('\n')}\n}\n`,
);

// Valores finales del modo oscuro, para pruebas y para quien los necesite fuera de CSS.
await writeFile('dist/tokens-dark.json', JSON.stringify({ color: { ...theme.dark.colors, ...STATUS_COLORS.dark } }, null, 2) + '\n');
