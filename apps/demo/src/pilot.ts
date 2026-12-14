// Datos del piloto (docs/especificacion/ejemplo.md), compartidos por React y Vue.
export interface Prefs {
  name: string;
  note: string;
  day: string | null;
  length: string;
  includeDone: boolean;
}

export const INITIAL: Prefs = { name: 'Taller de dibujo', note: '', day: 'fri', length: 'brief', includeDone: false };

export const DAYS = [
  { value: 'mon', label: 'Lunes' },
  { value: 'tue', label: 'Martes' },
  { value: 'wed', label: 'Miércoles' },
  { value: 'thu', label: 'Jueves' },
  { value: 'fri', label: 'Viernes' },
  { value: 'sat', label: 'Sábado' },
  { value: 'sun', label: 'Domingo' },
];

export const same = (a: Prefs, b: Prefs) => JSON.stringify(a) === JSON.stringify(b);

/** Simula una petición al servidor. */
export function fakeRequest(ms: number, fail = false): Promise<void> {
  return new Promise((resolve, reject) => setTimeout(() => (fail ? reject(new Error('fallo')) : resolve()), ms));
}
