// Comprueba los objetivos de contraste de foundations.md con los valores reales de los tokens.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const light = JSON.parse(await readFile(new URL('../dist/tokens.json', import.meta.url))).color;
const dark = JSON.parse(await readFile(new URL('../dist/tokens-dark.json', import.meta.url))).color;
const modes = { claro: light, oscuro: dark };

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const text = 4.5;
const ui = 3;
const pairs = [
  ['ink', 'surface', text], ['ink', 'canvas', text],
  ['muted', 'surface', text], ['muted', 'canvas', text],
  ['on-accent', 'accent', text], ['on-accent', 'accent-hover', text], ['accent', 'surface', text],
  ['on-accent', 'danger', text], ['danger', 'surface', text], ['success', 'surface', text], ['attention', 'surface', text],
  ['line', 'surface', ui], ['focus', 'surface', ui], ['focus', 'canvas', ui],
];

const statusPairs = [['danger', 'canvas', text], ['success', 'canvas', text], ['attention', 'canvas', text]];

for (const [mode, c] of Object.entries(modes)) {
  for (const [fg, bg, min] of [...pairs, ...statusPairs]) {
    test(`${mode}: ${fg} sobre ${bg} >= ${min}:1`, () => {
      const r = ratio(c[fg], c[bg]);
      assert.ok(r >= min, `${fg}/${bg} = ${r.toFixed(2)}:1`);
    });
  }
}

// Badge: texto de tono sobre su fondo tintado (10 % del tono mezclado con surface).
function mix(hex, base, amount) {
  const ch = (h, i) => parseInt(h.slice(i, i + 2), 16);
  return '#' + [1, 3, 5].map((i) => Math.round(ch(hex, i) * amount + ch(base, i) * (1 - amount))
    .toString(16).padStart(2, '0')).join('');
}
for (const [mode, c] of Object.entries(modes)) {
  for (const tone of ['success', 'attention']) {
    test(`${mode}: badge ${tone} sobre su tinte >= ${text}:1`, () => {
      const r = ratio(c[tone], mix(c[tone], c.surface, 0.1));
      assert.ok(r >= text, `${tone} = ${r.toFixed(2)}:1`);
    });
  }
  // Button critical en hover: danger 85 % hacia ink; quiet en hover: tinte del 8 % de accent sobre el fondo
  test(`${mode}: button critical hover, on-accent >= ${text}:1`, () => {
    const r = ratio(c['on-accent'], mix(c.danger, c.ink, 0.85));
    assert.ok(r >= text, `on-accent/critical hover = ${r.toFixed(2)}:1`);
  });
  for (const bg of ['surface', 'canvas']) {
    test(`${mode}: button quiet hover sobre ${bg}, accent >= ${text}:1`, () => {
      const r = ratio(c.accent, mix(c.accent, c[bg], 0.08));
      assert.ok(r >= text, `accent/quiet hover = ${r.toFixed(2)}:1`);
    });
  }
  // Banner: texto (ink) sobre el tinte del 7 % de cada tono
  for (const tone of ['accent', 'attention', 'danger']) {
    test(`${mode}: banner ${tone}, ink sobre su tinte >= ${text}:1`, () => {
      const r = ratio(c.ink, mix(c[tone], c.surface, 0.07));
      assert.ok(r >= text, `ink/${tone} = ${r.toFixed(2)}:1`);
    });
  }
  // Tooltip y Snackbar invierten: surface sobre ink
  test(`${mode}: surface sobre ink (tooltip, snackbar) >= ${text}:1`, () => {
    assert.ok(ratio(c.surface, c.ink) >= text);
  });
}

// tokens.css: valores por modo limpios (sin comentarios ni restos de descripción) y roles genéricos.
test('tokens.css declara el valor de cada rol por modo, y el rol donde cambian el tema o el modo', async () => {
  const css = await readFile(new URL('../dist/tokens.css', import.meta.url), 'utf8');
  const lines = css.split('\n');
  const names = Object.keys(light);
  for (const mode of ['light', 'dark']) {
    const values = lines.filter((l) => l.startsWith(`  --ds-${mode}-`));
    assert.equal(values.length, names.length);
    for (const line of values) assert.match(line, /^ {2}--ds-(light|dark)-[\w-]+: (#[0-9a-f]{6}|var\(--ds-[\w-]+\));$/i, line);
  }
  const roles = css.slice(css.indexOf(':root,\n[data-ds-theme],\n[data-ds-scheme] {'));
  for (const name of names) {
    assert.ok(roles.includes(`  --ds-color-${name}: light-dark(var(--ds-light-${name}), var(--ds-dark-${name}));`), name);
  }
  assert.equal(lines.filter((l) => l.includes('--ds-color-')).length, names.length);
});
