import { hexToOklch, isHex, oklchToHex, type Oklch } from './color';

export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type Step = (typeof STEPS)[number];
export type Scale = Record<Step, string>;

/** Luminosidad OKLCH objetivo por paso: de casi blanco (50) a casi negro (950). */
const LADDER: Record<Step, number> = {
  50: 0.975, 100: 0.94, 200: 0.88, 300: 0.8, 400: 0.7, 500: 0.6,
  600: 0.52, 700: 0.44, 800: 0.37, 900: 0.3, 950: 0.24,
};

/**
 * Cómo describir una escala:
 * - un color: se coloca exactamente en el paso de luminosidad más cercano y se generan los demás;
 * - `{ anchors }`: varios colores fijos en pasos concretos (p. ej. la paleta de foundations.md);
 * - una escala completa: se usa tal cual.
 */
export type ScaleInput = string | { anchors: Partial<Record<Step, string>> } | Scale;

function isFullScale(input: object): input is Scale {
  return STEPS.every((step) => typeof (input as Record<number, unknown>)[step] === 'string');
}

/** Paso cuya luminosidad objetivo está más cerca de `l`. */
export function nearestStep(l: number): Step {
  return STEPS.reduce((best, step) => (Math.abs(LADDER[step] - l) < Math.abs(LADDER[best] - l) ? step : best), STEPS[0]);
}

/** Croma relativo según la luminosidad: máximo en los tonos medios, menor cerca del blanco y del negro. */
const chromaShape = (l: number) => Math.max(0.12, 1 - ((l - 0.55) / 0.48) ** 2);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Interpola el tono por el arco más corto. Un color casi gris no aporta tono: se usa el del otro. */
function lerpHue(a: number, b: number, t: number, ca: number, cb: number): number {
  if (ca < 0.002) return b;
  if (cb < 0.002) return a;
  const delta = ((b - a + 540) % 360) - 180;
  return (a + delta * t + 360) % 360;
}

export function generateScale(input: ScaleInput): Scale {
  if (typeof input === 'object' && !('anchors' in input)) {
    if (!isFullScale(input)) throw new TypeError('Una escala completa necesita los pasos ' + STEPS.join(', '));
    STEPS.forEach((step) => {
      if (!isHex(input[step])) throw new TypeError(`Paso ${step}: color no válido "${input[step]}"`);
    });
    return { ...input };
  }

  let anchors: Partial<Record<Step, string>>;
  if (typeof input === 'string') {
    anchors = { [nearestStep(hexToOklch(input).l)]: input };
  } else {
    anchors = input.anchors;
  }

  const anchorSteps = STEPS.filter((step) => anchors[step]);
  if (anchorSteps.length === 0) throw new TypeError('La escala necesita al menos un color.');
  const anchorColor = Object.fromEntries(anchorSteps.map((step) => [step, hexToOklch(anchors[step]!)])) as Record<Step, Oklch>;

  // Las anclas deben ir de claro a oscuro, o la escala no sería monótona.
  for (let i = 1; i < anchorSteps.length; i++) {
    if (anchorColor[anchorSteps[i]!].l >= anchorColor[anchorSteps[i - 1]!].l) {
      throw new RangeError(`El ancla ${anchorSteps[i]} debe ser más oscura que la ${anchorSteps[i - 1]}.`);
    }
  }

  const first = anchorSteps[0]!;
  const last = anchorSteps[anchorSteps.length - 1]!;
  const scale = {} as Scale;

  for (const step of STEPS) {
    if (anchors[step]) {
      scale[step] = oklchToHex(anchorColor[step]);
      continue;
    }

    const prev = [...anchorSteps].reverse().find((s) => s < step);
    const next = anchorSteps.find((s) => s > step);
    let l: number;
    let c: number;
    let h: number;
    if (prev !== undefined && next !== undefined) {
      // entre dos anclas: interpolar luminosidad, croma relativo y tono en proporción a la escalera
      const a = anchorColor[prev];
      const b = anchorColor[next];
      const t = (LADDER[step] - LADDER[prev]) / (LADDER[next] - LADDER[prev]);
      l = a.l + t * (b.l - a.l);
      const relative = lerp(a.c / chromaShape(a.l), b.c / chromaShape(b.l), t);
      c = relative * chromaShape(l);
      h = lerpHue(a.h, b.h, t, a.c, b.c);
    } else {
      const ref = next !== undefined ? first : last;
      const base = anchorColor[ref];
      if (next !== undefined) {
        // más claro que la primera ancla: [50 … primera] → [escalera(50) … L de la primera]
        const t = (LADDER[step] - LADDER[50]) / (LADDER[first] - LADDER[50]);
        l = LADDER[50] + t * (base.l - LADDER[50]);
      } else {
        // más oscuro que la última ancla: [última … 950] → [L de la última … escalera(950)]
        const t = (LADDER[step] - LADDER[last]) / (LADDER[950] - LADDER[last]);
        l = base.l + t * (LADDER[950] - base.l);
      }
      c = (base.c * chromaShape(l)) / chromaShape(base.l);
      h = base.h;
    }
    scale[step] = oklchToHex({ l, c, h });
  }

  return scale;
}
