import { inject, type InjectionKey } from 'vue';
import type { SnackbarOptions } from '@kevincastle/citadel-core';

export interface SnackbarApi {
  /** Encola un aviso. Los duplicados consecutivos se agrupan. Devuelve su id. */
  notify: (message: string, options?: SnackbarOptions) => number;
  dismiss: (id?: number) => void;
}

export const snackbarKey: InjectionKey<SnackbarApi> = Symbol('ds-snackbar');

export function useSnackbar(): SnackbarApi {
  const api = inject(snackbarKey, null);
  if (!api) throw new Error('useSnackbar() necesita un <SnackbarProvider> por encima.');
  return api;
}
