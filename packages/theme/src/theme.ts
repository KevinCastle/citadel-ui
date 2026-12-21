import { contrast, hexToOklch } from './color';
import { generateScale, nearestStep, STEPS, type Scale, type ScaleInput, type Step } from './scale';

/**
 * Anclas de la paleta por defecto (foundations.md). Las escalas por defecto de @kevincastle/citadel-tokens
 * se generan desde aquí (scripts/default-scales.ts) y una prueba vigila que no se desincronicen.
 */
export const DEFAULT_ANCHORS = {
  primary: { anchors: { 700: '#175C50' } },
  secondary: { anchors: { 700: '#523A91' } },
  neutral: { anchors: { 50: '#F6F5EF', 600: '#69766E', 700: '#46544E', 900: '#232A28' } },
} satisfies Record<ScaleName, ScaleInput>;

export const SCALE_NAMES = ['primary', 'secondary', 'neutral'] as const;
export type ScaleName = (typeof SCALE_NAMES)[number];

export const ROLE_NAMES = ['canvas', 'surface', 'ink', 'muted', 'line', 'accent', 'accent-hover', 'on-accent', 'focus'] as const;
export type RoleName = (typeof ROLE_NAMES)[number];

/** Roles de estado: fijos (no dependen de la marca), con un valor por modo. */
export const STATUS_NAMES = ['danger', 'success', 'attention'] as const;
export type StatusName = (typeof STATUS_NAMES)[number];

/**
 * Valores de estado por modo. Los claros son los de foundations.md (también en tokens/src/color.json);
 * los oscuros son tonos claros que cumplen 4.5:1 sobre surface y canvas oscuros (lo vigilan las pruebas).
 */
export const STATUS_COLORS: Record<Scheme, Record<StatusName, string>> = {
  light: { danger: '#932F33', success: '#265F36', attention: '#7A4A00' },
  dark: { danger: '#F4A3A0', success: '#86CF98', attention: '#EDB95E' },
};

export type Scheme = 'light' | 'dark';

/** Un rol apunta a un paso de una escala o a un color fijo. */
export type RoleValue = { scale: ScaleName; step: Step } | { color: string };

export interface ContrastCheck {
  /** p. ej. "on-accent / accent" */
  pair: string;
  ratio: number;
  min: number;
  pass: boolean;
}

export interface ThemeOptions {
  /**
   * Modos que se generan. Por defecto los dos: el oscuro se aplica con `prefers-color-scheme: dark`
   * o con `data-ds-scheme="dark"`, y `data-ds-scheme="light"` lo impide.
   */
  schemes?: 'light' | 'light-dark';
  /** Color de marca principal: acción principal y selección. Por defecto, el de foundations.md. */
  primary?: ScaleInput;
  /** Color secundario. Hoy alimenta el anillo de foco. */
  secondary?: ScaleInput;
  /** Neutros: fondo, texto, ayudas y bordes. Por defecto, los de foundations.md. */
  neutral?: ScaleInput;
  /** Dónde se aplica el tema. `:root` para todo el sitio, o p. ej. `[data-ds-theme="acme"]` para una sección. */
  selector?: string;
}

export interface SchemeRoles {
  roles: Record<RoleName, RoleValue>;
  /** Valor final (hex) de cada rol. */
  colors: Record<RoleName, string>;
  checks: ContrastCheck[];
  /** `true` si todos los pares cumplen su mínimo. */
  ok: boolean;
}

export interface Theme extends SchemeRoles {
  scales: Record<ScaleName, Scale>;
  /** Roles del modo oscuro (si `schemes` es `light-dark`, el valor por defecto). */
  dark?: SchemeRoles;
  css: string;
}

const TEXT = 4.5;
const UI = 3;
const WHITE = '#ffffff';

type Needs = Array<{ against: string; min: number }>;

/** Pasos desde `from` hacia los oscuros (modo claro) o hacia los claros (modo oscuro). */
const walk = (from: Step, toward: 'darker' | 'lighter'): Step[] => {
  const i = STEPS.indexOf(from);
  return toward === 'darker' ? STEPS.slice(i) : STEPS.slice(0, i + 1).reverse();
};

/**
 * Elige el primer candidato que cumpla todos los mínimos.
 * Si ninguno cumple, se queda con el primero (y el informe lo marcará como fallo).
 */
function pickStep(scale: Scale, candidates: Step[], needs: Needs): Step {
  for (const step of candidates) {
    if (needs.every(({ against, min }) => contrast(scale[step], against) >= min)) return step;
  }
  return candidates[0]!;
}

/**
 * Paso preferido para un rol de marca: donde cae el color de marca (si se dio un solo color),
 * o el ancla más cercana a 700. Así el botón principal usa el color exacto de la marca
 * siempre que cumpla el contraste.
 */
function brandStep(input: ScaleInput | undefined, fallback: ScaleInput): Step {
  const source = input ?? fallback;
  if (typeof source === 'string') return nearestStep(hexToOklch(source).l);
  if ('anchors' in source) {
    const anchored = STEPS.filter((step) => source.anchors[step]);
    return anchored.reduce((best, step) =>
      Math.abs(STEPS.indexOf(step) - STEPS.indexOf(700)) < Math.abs(STEPS.indexOf(best) - STEPS.indexOf(700)) ? step : best,
    anchored[0] ?? 700);
  }
  return 700;
}

const nextDarker = (step: Step): Step => STEPS[Math.min(STEPS.indexOf(step) + 1, STEPS.length - 1)]!;
const nextLighter = (step: Step): Step => STEPS[Math.max(STEPS.indexOf(step) - 1, 0)]!;

const PAIRS: Array<[RoleName, RoleName, number]> = [
  ['ink', 'surface', TEXT], ['ink', 'canvas', TEXT],
  ['muted', 'surface', TEXT], ['muted', 'canvas', TEXT],
  ['line', 'surface', UI],
  ['on-accent', 'accent', TEXT], ['on-accent', 'accent-hover', TEXT], ['accent', 'surface', TEXT],
  ['focus', 'surface', UI], ['focus', 'canvas', UI],
];

function resolve(scales: Record<ScaleName, Scale>, roles: Record<RoleName, RoleValue>): SchemeRoles {
  const colors = Object.fromEntries(
    ROLE_NAMES.map((name) => {
      const role = roles[name];
      return [name, 'color' in role ? role.color : scales[role.scale][role.step]];
    }),
  ) as Record<RoleName, string>;
  const checks = PAIRS.map(([fg, bg, min]) => {
    const ratio = contrast(colors[fg], colors[bg]);
    return { pair: `${fg} / ${bg}`, ratio: Math.round(ratio * 100) / 100, min, pass: ratio >= min };
  });
  return { roles, colors, checks, ok: checks.every((c) => c.pass) };
}

/**
 * Modo oscuro: fondos desde los neutros oscuros, texto desde los claros y la marca en un tono
 * claro con texto oscuro encima. Si el color exacto de la marca cumple, se usa tal cual.
 */
function darkRoles(scales: Record<ScaleName, Scale>, options: ThemeOptions): SchemeRoles {
  const { primary, secondary, neutral } = scales;
  const canvas = neutral[950];
  const surface = neutral[900];
  const onSurfaces = (min: number) => [{ against: surface, min }, { against: canvas, min }];
  const brandFirst = (input: ScaleInput | undefined, fallback: ScaleInput, from: Step): Step[] => {
    const brand = brandStep(input, fallback);
    return [brand, ...walk(from, 'lighter').filter((step) => step !== brand)];
  };

  const inkStep = pickStep(neutral, walk(100, 'lighter'), onSurfaces(TEXT));
  const mutedStep = pickStep(neutral, walk(400, 'lighter'), onSurfaces(TEXT));
  const lineStep = pickStep(neutral, walk(500, 'lighter'), [{ against: surface, min: UI }]);
  const accentStep = pickStep(primary, brandFirst(options.primary, DEFAULT_ANCHORS.primary, 400), [
    { against: canvas, min: TEXT }, // on-accent = canvas
    { against: surface, min: TEXT },
  ]);
  const focusStep = pickStep(secondary, brandFirst(options.secondary, DEFAULT_ANCHORS.secondary, 400), onSurfaces(UI));

  return resolve(scales, {
    canvas: { scale: 'neutral', step: 950 },
    surface: { scale: 'neutral', step: 900 },
    ink: { scale: 'neutral', step: inkStep },
    muted: { scale: 'neutral', step: mutedStep },
    line: { scale: 'neutral', step: lineStep },
    accent: { scale: 'primary', step: accentStep },
    // en oscuro, el hover aclara
    'accent-hover': { scale: 'primary', step: nextLighter(accentStep) },
    'on-accent': { scale: 'neutral', step: 950 },
    focus: { scale: 'secondary', step: focusStep },
  });
}

export function createTheme(options: ThemeOptions = {}): Theme {
  const scales: Record<ScaleName, Scale> = {
    primary: generateScale(options.primary ?? DEFAULT_ANCHORS.primary),
    secondary: generateScale(options.secondary ?? DEFAULT_ANCHORS.secondary),
    neutral: generateScale(options.neutral ?? DEFAULT_ANCHORS.neutral),
  };
  const { primary, secondary, neutral } = scales;

  const surface = WHITE;
  const canvas = neutral[50];
  const onSurfaces = (min: number) => [{ against: surface, min }, { against: canvas, min }];

  const inkStep = pickStep(neutral, walk(900, 'darker'), onSurfaces(TEXT));
  const mutedStep = pickStep(neutral, walk(700, 'darker'), onSurfaces(TEXT));
  const lineStep = pickStep(neutral, walk(600, 'darker'), [{ against: surface, min: UI }]);
  // accent sirve de relleno (con texto blanco) y de texto sobre surface (botón quiet)
  const accentStep = pickStep(primary, walk(brandStep(options.primary, DEFAULT_ANCHORS.primary), 'darker'), [
    { against: WHITE, min: TEXT },
    { against: surface, min: TEXT },
  ]);
  const focusStep = pickStep(secondary, walk(brandStep(options.secondary, DEFAULT_ANCHORS.secondary), 'darker'), onSurfaces(UI));

  const roles: Record<RoleName, RoleValue> = {
    canvas: { scale: 'neutral', step: 50 },
    surface: { color: surface },
    ink: { scale: 'neutral', step: inkStep },
    muted: { scale: 'neutral', step: mutedStep },
    line: { scale: 'neutral', step: lineStep },
    accent: { scale: 'primary', step: accentStep },
    'accent-hover': { scale: 'primary', step: nextDarker(accentStep) },
    'on-accent': { color: WHITE },
    focus: { scale: 'secondary', step: focusStep },
  };

  const light = resolve(scales, roles);
  const dark = (options.schemes ?? 'light-dark') === 'light-dark' ? darkRoles(scales, options) : undefined;
  const theme = { scales, ...light, dark, ok: light.ok && (dark?.ok ?? true) };
  return { ...theme, css: themeToCss(theme, options.selector ?? ':root') };
}

const roleValue = (role: RoleValue) => ('color' in role ? role.color : `var(--ds-${role.scale}-${role.step})`);

/**
 * Valor de cada rol en cada modo: `--ds-light-*` y `--ds-dark-*`. Es lo que define un tema, junto a sus
 * escalas; se declaran donde se aplica el tema y se heredan desde ahí. Sin modo oscuro, el valor
 * oscuro es el claro: así una sección con `data-ds-scheme="dark"` dentro del tema no cambia.
 */
export function schemeDeclarations(light: Record<RoleName, RoleValue>, dark: Record<RoleName, RoleValue> | undefined): string[] {
  const values = (roles: Record<RoleName, RoleValue>, status: Record<StatusName, string>): Array<[string, string]> => [
    ...ROLE_NAMES.map((name): [string, string] => [name, roleValue(roles[name])]),
    ...STATUS_NAMES.map((name): [string, string] => [name, status[name]]),
  ];
  const lightValues = values(light, STATUS_COLORS.light);
  const darkValues = dark ? values(dark, STATUS_COLORS.dark) : lightValues.map(([name]) => [name, `var(--ds-light-${name})`]);
  return [
    ...lightValues.map(([name, value]) => `  --ds-light-${name}: ${value};`),
    ...darkValues.map(([name, value]) => `  --ds-dark-${name}: ${value};`),
  ];
}

/**
 * Roles (`--ds-color-*`): `light-dark(var(--ds-light-*), var(--ds-dark-*))`, iguales en todos los temas.
 * El modo lo decide el `color-scheme` heredado del contenedor más cercano con `data-ds-scheme` (o del
 * sistema), y los valores, el tema más cercano.
 *
 * @kevincastle/citadel-tokens los declara también en `[data-ds-scheme]`: hay minificadores (Lightning
 * CSS, el de Vite) que sustituyen `light-dark()` por variables, y entonces el modo queda resuelto en el
 * elemento que declara el rol, no en el que lo usa. Al ser genéricos, repetirlos ahí no cambia de tema.
 */
export function roleDeclarations({ dark = true }: { dark?: boolean } = {}): string[] {
  return [...ROLE_NAMES, ...STATUS_NAMES].map((name) =>
    `  --ds-color-${name}: ${dark ? `light-dark(var(--ds-light-${name}), var(--ds-dark-${name}))` : `var(--ds-light-${name})`};`);
}

export function themeToCss(theme: Pick<Theme, 'scales' | 'roles' | 'dark'>, selector = ':root'): string {
  const lines: string[] = [];
  for (const name of SCALE_NAMES) {
    for (const step of STEPS) lines.push(`  --ds-${name}-${step}: ${theme.scales[name][step]};`);
  }
  // Los roles se declaran junto a las escalas: así un tema acotado a una sección recalcula sus roles
  // a partir de sus propias escalas (var() se resuelve donde se declara).
  lines.push(...schemeDeclarations(theme.roles, theme.dark?.roles), ...roleDeclarations({ dark: Boolean(theme.dark) }));
  // Un tema solo claro fija también los controles nativos en claro.
  if (!theme.dark) lines.push('  color-scheme: light;');
  return `/* Generado por @kevincastle/citadel-theme */\n${selector} {\n${lines.join('\n')}\n}\n`;
}

/** Informe legible de contraste, para consola. */
export function formatChecks(checks: ContrastCheck[]): string {
  return checks
    .map((c) => `${c.pass ? '✓' : '✗'} ${c.pair.padEnd(26)} ${c.ratio.toFixed(2).padStart(5)}:1  (mín. ${c.min}:1)`)
    .join('\n');
}
