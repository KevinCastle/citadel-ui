import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_ANCHORS, SCALE_NAMES, STATUS_COLORS, STEPS, contrast, createTheme, generateScale, hexToOklch, nearestStep, oklchToHex,
} from '../src';

const lightness = (hex: string) => hexToOklch(hex).l;

describe('color', () => {
  it('ida y vuelta sRGB → OKLCH → sRGB conserva el color', () => {
    for (const hex of ['#175c50', '#523a91', '#f6f5ef', '#000000', '#ffffff', '#ff0000', '#ffd400']) {
      expect(oklchToHex(hexToOklch(hex))).toBe(hex);
    }
  });

  it('ajusta al gamut sRGB los colores imposibles', () => {
    expect(oklchToHex({ l: 0.7, c: 0.5, h: 150 })).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('contraste WCAG conocido', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrast('#175C50', '#FFFFFF')).toBeCloseTo(7.83, 2);
  });

  it('rechaza colores no hexadecimales con un mensaje claro', () => {
    expect(() => generateScale('azul')).toThrow(/Color no válido/);
  });
});

describe('generateScale', () => {
  it('desde un color: lo coloca exacto en su paso y la escala va de claro a oscuro', () => {
    for (const brand of ['#0057B8', '#E4002B', '#FFD400', '#6B21A8', '#808080']) {
      const scale = generateScale(brand);
      expect(scale[nearestStep(lightness(brand))]).toBe(brand.toLowerCase());
      const ls = STEPS.map((s) => lightness(scale[s]));
      for (let i = 1; i < ls.length; i++) expect(ls[i]!).toBeLessThan(ls[i - 1]!);
    }
  });

  it('con anclas: respeta cada ancla y sigue siendo monótona', () => {
    const scale = generateScale(DEFAULT_ANCHORS.neutral);
    expect(scale[50]).toBe('#f6f5ef');
    expect(scale[600]).toBe('#69766e');
    expect(scale[700]).toBe('#46544e');
    expect(scale[900]).toBe('#232a28');
    const ls = STEPS.map((s) => lightness(scale[s]));
    for (let i = 1; i < ls.length; i++) expect(ls[i]!).toBeLessThan(ls[i - 1]!);
  });

  it('rechaza anclas desordenadas', () => {
    expect(() => generateScale({ anchors: { 100: '#222222', 800: '#eeeeee' } })).toThrow(/más oscura/);
  });

  it('acepta una escala completa tal cual', () => {
    const full = generateScale('#0057B8');
    expect(generateScale(full)).toEqual(full);
  });
});

describe('createTheme', () => {
  it('sin opciones reproduce la paleta de foundations.md y pasa todos los contrastes', () => {
    const theme = createTheme();
    expect(theme.ok).toBe(true);
    expect(theme.colors).toMatchObject({
      canvas: '#f6f5ef', surface: '#ffffff', ink: '#232a28', muted: '#46544e',
      line: '#69766e', accent: '#175c50', 'on-accent': '#ffffff', focus: '#523a91',
    });
  });

  it('las escalas por defecto de @kevincastle/citadel-tokens están sincronizadas con DEFAULT_ANCHORS', () => {
    const tokens = JSON.parse(readFileSync(new URL('../../tokens/src/scale.json', import.meta.url), 'utf8'));
    for (const name of SCALE_NAMES) {
      const scale = generateScale(DEFAULT_ANCHORS[name]);
      for (const step of STEPS) expect(tokens[name][step].$value).toBe(scale[step]);
    }
  });

  it('si el paso 700 no cumple con texto blanco, baja al siguiente que sí', () => {
    // gris medio anclado en 700: blanco sobre #8a8a8a = 3.45:1
    const theme = createTheme({ primary: { anchors: { 700: '#8a8a8a' } } });
    const accent = theme.roles.accent;
    expect('step' in accent && accent.step).toBeGreaterThan(700);
    expect(contrast(theme.colors.accent, '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(theme.ok).toBe(true);
  });

  it('marca clara (amarillo): el accent nunca es el amarillo en sí, sino un paso que cumple', () => {
    const theme = createTheme({ primary: '#FFD400' });
    expect(theme.colors.accent).not.toBe('#ffd400');
    expect(contrast(theme.colors.accent, '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(theme.scales.primary[nearestStep(lightness('#FFD400'))]).toBe('#ffd400');
  });

  it('si el color de marca cumple, accent es exactamente ese color', () => {
    expect(createTheme({ primary: '#0057B8' }).colors.accent).toBe('#0057b8');
    expect(createTheme({ primary: '#E4002B' }).colors.accent).toBe('#e4002b');
    expect(createTheme({ secondary: '#0057B8' }).colors.focus).toBe('#0057b8');
  });

  it('accent-hover es siempre un paso más oscuro que accent', () => {
    for (const primary of ['#0057B8', '#E4002B', '#FFD400']) {
      const { roles } = createTheme({ primary });
      if ('step' in roles.accent && 'step' in roles['accent-hover']) {
        expect(STEPS.indexOf(roles['accent-hover'].step)).toBe(STEPS.indexOf(roles.accent.step) + 1);
      }
    }
  });

  it('informa los pares que no se pueden cumplir', () => {
    // una escala completa casi blanca: ningún paso sirve de accent
    const pale = Object.fromEntries(STEPS.map((s) => [s, '#f4f4f4'])) as Record<(typeof STEPS)[number], string>;
    const theme = createTheme({ primary: pale });
    expect(theme.ok).toBe(false);
    expect(theme.checks.find((c) => c.pair === 'on-accent / accent')?.pass).toBe(false);
  });

  it('el CSS acotado declara escalas, valores por modo y roles en el mismo selector', () => {
    const { css } = createTheme({ primary: '#0057B8', selector: '[data-ds-theme="acme"]' });
    expect(css).toContain('[data-ds-theme="acme"] {');
    expect(css).toContain('--ds-primary-700:');
    expect(css).toMatch(/--ds-light-accent: var\(--ds-primary-\d+\);/);
    expect(css).toContain('--ds-light-on-accent: #ffffff;');
    expect(css).toContain('--ds-dark-on-accent: var(--ds-neutral-950);');
    expect(css).toContain('--ds-color-accent: light-dark(var(--ds-light-accent), var(--ds-dark-accent));');
  });
});

describe('modo oscuro', () => {
  it('el tema por defecto cumple en los dos modos', () => {
    const theme = createTheme();
    expect(theme.dark?.ok).toBe(true);
    expect(theme.ok).toBe(true);
  });

  it('fondos oscuros, texto claro y texto oscuro sobre accent', () => {
    const { dark } = createTheme();
    expect(lightness(dark!.colors.canvas)).toBeLessThan(lightness(dark!.colors.surface));
    expect(lightness(dark!.colors.ink)).toBeGreaterThan(0.85);
    expect(lightness(dark!.colors['on-accent'])).toBeLessThan(lightness(dark!.colors.accent));
    // en oscuro, el hover aclara
    expect(lightness(dark!.colors['accent-hover'])).toBeGreaterThan(lightness(dark!.colors.accent));
  });

  it('conserva el color exacto de la marca si cumple también en oscuro', () => {
    expect(createTheme({ primary: '#FFD100' }).dark!.colors.accent).toBe('#ffd100');
  });

  it('marcas oscuras: el acento oscuro sale de un paso claro que cumple', () => {
    for (const primary of ['#175C50', '#1D4ED8', '#E4002B', '#111111']) {
      const { dark } = createTheme({ primary });
      expect(dark!.checks.filter((c) => c.pair.includes('accent')).every((c) => c.pass)).toBe(true);
    }
  });

  it('schemes: "light" genera valores simples y fija color-scheme: light', () => {
    const theme = createTheme({ schemes: 'light' });
    expect(theme.dark).toBeUndefined();
    expect(theme.css).not.toContain('light-dark(');
    expect(theme.css).toContain('color-scheme: light;');
    // y no deja que una sección oscura dentro del tema tome los valores oscuros de otro
    expect(theme.css).toContain('--ds-dark-accent: var(--ds-light-accent);');
  });

  it('cada rol toma su valor por modo, todo en un solo bloque', () => {
    const { css, roles, dark } = createTheme({ selector: '[data-ds-theme="acme"]' });
    const step = (r: (typeof roles)['accent']) => ('step' in r ? r.step : '');
    expect(css).toContain(`--ds-light-accent: var(--ds-primary-${step(roles.accent)});`);
    expect(css).toContain(`--ds-dark-accent: var(--ds-primary-${step(dark!.roles.accent)});`);
    expect(css).toContain('--ds-light-danger: #932F33;');
    expect(css).toContain('--ds-dark-danger: #F4A3A0;');
    expect(css).toContain('--ds-color-danger: light-dark(var(--ds-light-danger), var(--ds-dark-danger));');
    expect(css.match(/\{/g)).toHaveLength(1);
  });

  it('los roles claros de @kevincastle/citadel-tokens (color.json) coinciden con el tema por defecto', () => {
    const light = JSON.parse(readFileSync(new URL('../../tokens/dist/tokens.json', import.meta.url), 'utf8')).color;
    const theme = createTheme();
    for (const [name, value] of Object.entries(theme.colors)) expect(light[name].toLowerCase()).toBe(value.toLowerCase());
    for (const [name, value] of Object.entries(STATUS_COLORS.light)) expect(light[name].toLowerCase()).toBe(value.toLowerCase());
  });

  it('@kevincastle/citadel-tokens usa los mismos roles oscuros que el tema por defecto', () => {
    const dark = JSON.parse(readFileSync(new URL('../../tokens/dist/tokens-dark.json', import.meta.url), 'utf8')).color;
    const theme = createTheme();
    for (const [name, value] of Object.entries(theme.dark!.colors)) expect(dark[name]).toBe(value);
  });
});

describe('CLI', () => {
  const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));

  it('imprime el CSS y el informe', () => {
    const out = execFileSync('node', [cli, '--primary', '#0057B8'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    expect(out).toContain(':root {');
    expect(out).toContain('--ds-color-accent:');
  });

  it('sale con error ante un color no válido', () => {
    expect(() => execFileSync('node', [cli, '--primary', 'nope'], { stdio: 'pipe' })).toThrow();
  });

  it('con colores sueltos muy claros compensa bajando pasos en vez de fallar', () => {
    // una escala generada siempre llega a pasos oscuros, así que hay un paso que cumple
    const out = execFileSync('node', [cli, '--neutral', '#f4f4f4', '--secondary', '#f0f0f0'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    expect(out).toContain('--ds-color-focus:');
  });

  it('--force escribe el tema aunque falle', () => {
    const out = execFileSync('node', [cli, '--primary', '#0057B8', '--force'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    expect(out).toContain('--ds-primary-50');
  });
});
