import { expect, test } from '@playwright/test';

const background = (selector: string) => (page: import('@playwright/test').Page) =>
  page.locator(selector).first().evaluate((el) => getComputedStyle(el).backgroundColor);
const hero = background('.hero');

test('elegir una marca repinta la página, se guarda y llega a las demás', async ({ page }) => {
  await page.goto('/index.html');
  const before = await hero(page);
  await page.getByRole('radio', { name: 'Cobalto' }).check();
  await expect.poll(() => hero(page)).toBe('rgb(11, 79, 214)');
  await expect(page.locator('.fort__verdict')).toContainText('20 de 20 contrastes cumplen');

  await page.goto('/tema.html');
  await expect(page.getByLabel('Primario', { exact: true })).toHaveValue('#0B4FD6');
  expect(await background('.band')(page)).toBe('rgb(11, 79, 214)');

  await page.goto('/index.html');
  await expect(page.getByRole('radio', { name: 'Cobalto' })).toBeChecked();
  await page.getByRole('radio', { name: 'Citadel' }).check();
  await expect.poll(() => hero(page)).toBe(before);
});

test('una marca sin contraste suficiente se ajusta y se explica', async ({ page }) => {
  await page.goto('/index.html');
  await page.getByRole('radio', { name: 'Amarillo' }).check();
  await expect(page.locator('.fort__verdict')).toContainText('El sistema usa #7D6700');
});

test('las dos mitades conservan su modo aunque la página fuerce otro', async ({ page }) => {
  await page.goto('/index.html');
  for (const mode of ['light', 'dark']) {
    await page.getByLabel('Modo').selectOption(mode);
    expect(await background('.half[data-ds-scheme="light"]')(page)).toBe('rgb(246, 245, 239)');
    expect(await background('.half[data-ds-scheme="dark"]')(page)).toBe('rgb(27, 33, 31)');
  }
});

test('la muralla no pasa por detrás del texto de la portada', async ({ page }) => {
  for (const width of [320, 768, 1153, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/index.html');
    const overlaps = await page.evaluate(() => {
      // Cada línea de texto, contra los rellenos reales del plano (no su caja)
      const walls = [...document.querySelectorAll<SVGGeometryElement>('.fort__wall')];
      const texts = [...document.querySelectorAll('.site-header a, .site-header label, .hero__copy h1, .hero__copy p, .hero__copy a')];
      return texts.filter((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return [...range.getClientRects()].some((r) => walls.some((wall) => {
          const toLocal = wall.getScreenCTM()!.inverse();
          for (let i = 0; i <= 20; i++) for (const y of [r.top, (r.top + r.bottom) / 2, r.bottom]) {
            if (wall.isPointInFill(new DOMPoint(r.left + (r.width * i) / 20, y).matrixTransform(toLocal))) return true;
          }
          return false;
        }));
      }).map((el) => el.textContent);
    });
    expect(overlaps, `${width} px`).toEqual([]);
  }
});

test('un tema guardado con un CSS antiguo se regenera al cargar', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('citadel-demo-brand', JSON.stringify({
    primary: '#0B4FD6', css: ':root { --ds-color-accent: red }',
  })));
  await page.goto('/index.html');
  await expect.poll(() => hero(page)).toBe('rgb(11, 79, 214)');
});

test('cada tecnología muestra los paquetes que hay que instalar', async ({ page }) => {
  await page.goto('/index.html');
  const command = page.locator('.install code');
  await expect(command).toHaveText('npm install @kevcastles/citadel-react @kevcastles/citadel-css');
  await page.getByRole('button', { name: 'Vue', exact: true }).click();
  await expect(command).toHaveText('npm install @kevcastles/citadel-vue @kevcastles/citadel-css');
});
