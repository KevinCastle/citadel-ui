// Regenera packages/tokens/src/scale.json desde DEFAULT_ANCHORS (usa la compilación de dist/).
// Uso: pnpm --filter @kevincastle/citadel-theme gen:defaults
import { writeFileSync } from 'node:fs';
import { DEFAULT_ANCHORS, SCALE_NAMES, STEPS, generateScale } from '../dist/index.js';

const descriptions = {
  primary: 'Marca principal. Por defecto anclada en #175C50 (700).',
  secondary: 'Marca secundaria. Hoy solo alimenta el foco. Por defecto anclada en #523A91 (700).',
  neutral: 'Neutros: fondo, texto, ayudas y bordes. Anclas de foundations.md en 50, 600, 700 y 900.',
};

const json = Object.fromEntries(
  SCALE_NAMES.map((name) => {
    const scale = generateScale(DEFAULT_ANCHORS[name]);
    return [name, {
      $type: 'color',
      $description: descriptions[name],
      ...Object.fromEntries(STEPS.map((step) => [step, { $value: scale[step] }])),
    }];
  }),
);

writeFileSync(new URL('../../tokens/src/scale.json', import.meta.url), JSON.stringify(json, null, 2) + '\n');
console.log('scale.json actualizado');
