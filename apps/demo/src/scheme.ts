// Selector de modo de la demo: Sistema / Claro / Oscuro. Se guarda entre páginas.
// El atributo se aplica antes en un script del <head> para evitar un destello.
const KEY = 'citadel-demo-scheme';
type Choice = 'system' | 'light' | 'dark';

function apply(choice: Choice) {
  if (choice === 'system') delete document.documentElement.dataset.dsScheme;
  else document.documentElement.dataset.dsScheme = choice;
}

const nav = document.querySelector('.demo nav');
if (nav) {
  const saved = (localStorage.getItem(KEY) as Choice | null) ?? 'system';
  const wrap = document.createElement('div');
  wrap.className = 'demo__scheme';
  wrap.innerHTML = `
    <label class="ds-field__label" for="demo-scheme">Modo</label>
    <select class="ds-input ds-select" id="demo-scheme">
      <option value="system">Sistema</option>
      <option value="light">Claro</option>
      <option value="dark">Oscuro</option>
    </select>`;
  const select = wrap.querySelector('select')!;
  select.value = saved;
  select.addEventListener('change', () => {
    const choice = select.value as Choice;
    localStorage.setItem(KEY, choice);
    apply(choice);
  });
  nav.after(wrap);
}
