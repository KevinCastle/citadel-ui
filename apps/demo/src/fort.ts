// Geometría de la ciudadela: planta hexagonal con seis baluartes, la misma del logo.
// Origen en el centro del patio; la puerta mira a la derecha.
type Point = [number, number];

const polar = (radius: number, degrees: number): Point => {
  const a = (degrees * Math.PI) / 180;
  return [Math.round(radius * Math.cos(a) * 10) / 10, Math.round(radius * Math.sin(a) * 10) / 10];
};
const path = (points: Point[], close = true) => `M${points.map((p) => p.join(' ')).join('L')}${close ? 'Z' : ''}`;
const CORNERS = [30, 90, 150, 210, 270, 330];

/** Trazado abaluartado: base del flanco, hombro, punta, hombro y base, seis veces. */
const trace = (tip: number, shoulder: number, shoulderDeg: number, base: number, baseDeg: number) =>
  CORNERS.flatMap((a) => [
    polar(base, a - baseDeg), polar(shoulder, a - shoulderDeg), polar(tip, a), polar(shoulder, a + shoulderDeg), polar(base, a + baseDeg),
  ]);

const COURT = 262;
const court = CORNERS.map((a) => polar(COURT, a));
const walls = trace(400, 345, 15, 292, 9);

/** Muralla: el trazado exterior y el patio en un solo contorno, abierto por la puerta. */
export const WALLS = path([...walls, ...[...court].reverse()]);
/** Patio y paso de la puerta. */
export const COURT_FLOOR = path([...court, walls[walls.length - 1]!, walls[0]!]);
/** Revellines: las defensas sueltas delante de la muralla. Sin el de la izquierda, donde va el titular. */
export const RAVELINS = [0, 60, 120, 240, 300]
  .map((a) => path([polar(328, a - 9), polar(412, a), polar(328, a + 9), polar(313, a)])).join('');
/** Foso y glacis: contornos cada vez más abiertos. */
export const OUTWORKS = [1, 1.13, 1.28, 1.45].map((k) =>
  path(CORNERS.flatMap((a) => [polar(455 * k, a), polar(411 * k, a + 15), polar(455 * k, a + 30), polar(411 * k, a + 45)])));

/** Estrella de seis puntas para el repintado, centrada en (x, y). Mismos vértices a cualquier radio. */
export const starClip = (x: number, y: number, radius: number) =>
  `polygon(${CORNERS.flatMap((a) => [polar(radius, a), polar(radius * 0.72, a + 30)])
    .map(([px, py]) => `${x + px}px ${y + py}px`).join(', ')})`;
