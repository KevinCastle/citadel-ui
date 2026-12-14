export interface SelectOption {
  /** Clave estable que se guarda (p. ej. "fri"). */
  value: string;
  /** Texto legible (p. ej. "Viernes"). */
  label: string;
  disabled?: boolean;
}

export type RadioGroupContext = {
  name: () => string;
  value: () => string | null;
  select: (value: string) => void;
};

export type ButtonEmphasis = 'primary' | 'secondary' | 'quiet' | 'critical';
export type ButtonSize = 'sm' | 'md';
