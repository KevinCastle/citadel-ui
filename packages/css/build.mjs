// Empaqueta tokens + base + componentes en dist/index.css, y copia cada archivo suelto
// para quien quiera importar solo lo que usa.
import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const tokensPath = require.resolve('@kevincastle/citadel-tokens/tokens.css');

// Iconos: en src se escribe phosphor('nombre', 'grosor'[, 'color']) y aquí se sustituye por el
// SVG de @phosphor-icons/core (MIT) como data URI. Sin dependencia en tiempo de ejecución.
const phosphorDir = path.resolve(path.dirname(require.resolve('@phosphor-icons/core')), '../assets');
const usedIcons = new Set();
async function inlineIcons(css, file) {
  const re = /phosphor\(\s*'([\w-]+)'\s*,\s*'(\w+)'(?:\s*,\s*'([^']+)')?\s*\)/g;
  const matches = [...css.matchAll(re)];
  for (const [call, name, weight, color = 'black'] of matches) {
    const svgFile = `${phosphorDir}/${weight}/${weight === 'regular' ? name : `${name}-${weight}`}.svg`;
    let svg;
    try {
      svg = await readFile(svgFile, 'utf8');
    } catch {
      throw new Error(`${file}: no existe el icono de Phosphor ${call}`);
    }
    usedIcons.add(`${name} (${weight})`);
    svg = svg.trim().replace('fill="currentColor"', `fill="${color}"`);
    css = css.replace(call, `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  }
  return css;
}

const LAYERS = '@layer ds.tokens, ds.base, ds.components;\n';
const components = (await readdir('src/components')).filter((f) => f.endsWith('.css')).sort();

await rm('dist', { recursive: true, force: true });
await mkdir('dist/components', { recursive: true });

const tokens = `@layer ds.tokens {\n${await readFile(tokensPath, 'utf8')}\n}\n`;
const base = await inlineIcons(await readFile('src/base.css', 'utf8'), 'base.css');
const parts = await Promise.all(
  components.map(async (f) => inlineIcons(await readFile(`src/components/${f}`, 'utf8'), f)),
);

await writeFile('dist/tokens.css', LAYERS + tokens);
await writeFile('dist/base.css', LAYERS + base);
await Promise.all(components.map((f, i) => writeFile(`dist/components/${f}`, LAYERS + parts[i])));
await writeFile('dist/index.css', [LAYERS, tokens, base, ...parts].join('\n'));

// TypeScript 6 comprueba los imports sin nombre: sin esto, `import '@kevincastle/citadel-css'` no compila.
await writeFile('dist/index.d.ts', 'export {};\n');

console.log(`@kevincastle/citadel-css: index.css + ${components.length} componentes; iconos Phosphor: ${[...usedIcons].sort().join(', ')}`);
