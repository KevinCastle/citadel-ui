import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const load = (path) => readFile(fileURLToPath(import.meta.resolve(`@kevincastle/citadel-css/${path}`)), 'utf8');

test('se puede importar por partes: tokens, base y componentes, cada uno en su capa', async () => {
  for (const [path, layer] of [['tokens.css', 'ds.tokens'], ['base.css', 'ds.base'], ['components/button.css', 'ds.components']]) {
    const css = await load(path);
    // el mismo orden de capas en cada archivo: no importa cuál se cargue primero
    assert.ok(css.startsWith('@layer ds.tokens, ds.base, ds.components;'), path);
    assert.ok(css.includes(`@layer ${layer} {`), path);
  }
});
