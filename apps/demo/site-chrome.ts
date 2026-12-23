import type { Plugin } from 'vite';

// Cabecera y <head> comunes a todas las páginas. Se insertan al servir o compilar, no en el
// navegador: así no hay salto de contenido y cada página sigue siendo un HTML completo.
export const MARK_PATH = 'M50.3 38.7L57.2 38.3L59.7 48L50.1 50.7L46.9 44.5L35.4 51.2L39.2 57L32 64L24.8 57L28.6 51.2L17.1 44.5L13.9 50.7L4.3 48L6.8 38.3L13.7 38.7L13.7 25.3L6.8 25.7L4.3 16L13.9 13.3L17.1 19.5L28.6 12.8L24.8 7L32 0L39.2 7L35.4 12.8L46.9 19.5L50.1 13.3L59.7 16L57.2 25.7L50.3 25.3L41.5 26.5L32 21L22.5 26.5L22.5 37.5L32 43L41.5 37.5Z';

const PAGES = [
  ['index', 'Inicio'],
  ['html', 'HTML + CSS'],
  ['react', 'React'],
  ['vue', 'Vue'],
  ['tema', 'Temas'],
] as const;

// Antes de pintar: modo y marca guardados, para que no haya un destello con los valores por defecto.
const HEAD = `<link rel="icon" href="/citadel.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="/src/css-entry.css" />
    <style id="brand-theme"></style>
    <script>try{var s=localStorage.getItem('citadel-demo-scheme');if(s==='light'||s==='dark')document.documentElement.dataset.dsScheme=s;var b=JSON.parse(localStorage.getItem('citadel-demo-brand'));if(b&&b.css)document.getElementById('brand-theme').textContent=b.css}catch(e){}</script>
    <script type="module" src="/src/site.ts"></script>`;

const header = (current: string) => `<header class="site-header">
      <a class="logo" href="./index.html"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="${MARK_PATH}" /></svg>Citadel</a>
      <nav aria-label="Páginas">${PAGES.map(([name, label]) =>
        `<a href="./${name}.html"${name === current ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
      <div class="site-scheme">
        <label for="site-scheme">Modo</label>
        <select class="ds-input ds-select" id="site-scheme">
          <option value="system">Sistema</option>
          <option value="light">Claro</option>
          <option value="dark">Oscuro</option>
        </select>
      </div>
    </header>`;

export function siteChrome(): Plugin {
  return {
    name: 'site-chrome',
    transformIndexHtml: {
      order: 'pre',
      handler(html, { path }) {
        const current = /(\w+)\.html$/.exec(path)?.[1] ?? 'index';
        return html.replace('<!-- site:head -->', () => HEAD).replace('<!-- site:header -->', () => header(current));
      },
    },
  };
}
