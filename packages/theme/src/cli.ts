#!/usr/bin/env node
// citadel-theme --primary "#0057B8" [--secondary "#…"] [--neutral "#…"] [--selector ":root"] [--light-only] [--out tema.css] [--force]
import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { createTheme, formatChecks } from './theme';

const { values } = parseArgs({
  options: {
    primary: { type: 'string' },
    secondary: { type: 'string' },
    neutral: { type: 'string' },
    selector: { type: 'string', default: ':root' },
    out: { type: 'string', short: 'o' },
    force: { type: 'boolean', default: false },
    'light-only': { type: 'boolean', default: false },
    help: { type: 'boolean', short: 'h' },
  },
});

if (values.help) {
  console.log(`Uso: citadel-theme --primary "#0057B8" [--secondary "#…"] [--neutral "#…"]
             [--selector ":root" | '[data-ds-theme="acme"]'] [--light-only] [--out tema.css] [--force]

Genera las escalas y los roles de un tema, en modo claro y oscuro (o solo claro con
--light-only). Sale con error si algún par no cumple el contraste mínimo, salvo con --force.`);
  process.exit(0);
}

try {
  const theme = createTheme({
    primary: values.primary,
    secondary: values.secondary,
    neutral: values.neutral,
    selector: values.selector,
    schemes: values['light-only'] ? 'light' : 'light-dark',
  });
  console.error(`Modo claro\n${formatChecks(theme.checks)}`);
  if (theme.dark) console.error(`\nModo oscuro\n${formatChecks(theme.dark.checks)}`);
  if (!theme.ok && !values.force) {
    console.error('\nEl tema no cumple el contraste mínimo. Ajusta los colores o usa --force.');
    process.exit(1);
  }
  if (values.out) {
    writeFileSync(values.out, theme.css);
    console.error(`\nTema escrito en ${values.out}`);
  } else {
    process.stdout.write(theme.css);
  }
} catch (error) {
  console.error((error as Error).message);
  process.exit(2);
}
