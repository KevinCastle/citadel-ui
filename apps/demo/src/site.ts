// Estado común de la demo: modo (Sistema / Claro / Oscuro) y marca. Se guardan entre páginas.
// site-chrome.ts los aplica antes de pintar, con un script en el <head>.
import { createTheme, type Theme } from '@kevincastle/citadel-theme';

const SCHEME_KEY = 'citadel-demo-scheme';
const BRAND_KEY = 'citadel-demo-brand';

export interface Brand { primary?: string; secondary?: string; neutral?: string }

export function getBrand(): Brand {
  try {
    const { primary, secondary, neutral } = JSON.parse(localStorage.getItem(BRAND_KEY) ?? '{}');
    return { primary, secondary, neutral };
  } catch {
    return {};
  }
}

/** Genera el tema, lo aplica a toda la página y lo guarda. Sin colores, vuelve al de Citadel. */
export function applyBrand(brand: Brand): Theme {
  const theme = createTheme(brand);
  document.getElementById('brand-theme')!.textContent = theme.css;
  const custom = brand.primary || brand.secondary || brand.neutral;
  if (custom) localStorage.setItem(BRAND_KEY, JSON.stringify({ ...brand, css: theme.css }));
  else localStorage.removeItem(BRAND_KEY);
  return theme;
}

// El CSS guardado puede venir de una versión anterior de citadel-theme: se genera de nuevo al cargar.
if (localStorage.getItem(BRAND_KEY)) applyBrand(getBrand());

const systemDark = matchMedia('(prefers-color-scheme: dark)');

export function getScheme(): 'light' | 'dark' {
  const forced = document.documentElement.dataset.dsScheme;
  if (forced === 'light' || forced === 'dark') return forced;
  return systemDark.matches ? 'dark' : 'light';
}

export function onSchemeChange(listener: () => void): () => void {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributeFilter: ['data-ds-scheme'] });
  systemDark.addEventListener('change', listener);
  return () => {
    observer.disconnect();
    systemDark.removeEventListener('change', listener);
  };
}

const select = document.querySelector<HTMLSelectElement>('#site-scheme');
if (select) {
  select.value = document.documentElement.dataset.dsScheme ?? 'system';
  select.addEventListener('change', () => {
    localStorage.setItem(SCHEME_KEY, select.value);
    if (select.value === 'system') delete document.documentElement.dataset.dsScheme;
    else document.documentElement.dataset.dsScheme = select.value;
  });
}
