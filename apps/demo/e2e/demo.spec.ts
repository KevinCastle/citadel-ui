import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function expectAccessible(page: Page) {
  // axe mide colores a media transición si no se espera
  await page.evaluate(() => Promise.allSettled(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished)));
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`axe · ${colorScheme}`, () => {
    test.use({ colorScheme });

    for (const name of ['index', 'html', 'react', 'vue', 'tema']) {
      test(`${name}.html`, async ({ page }) => {
        await page.goto(`/${name}.html`);
        await expect(page.getByLabel('Modo')).toBeVisible();
        await expectAccessible(page);
      });
    }

    for (const name of ['react', 'vue']) {
      test.describe(name, () => {
        test.beforeEach(({ page }) => page.goto(`/${name}.html`));

        test('error de campo', async ({ page }) => {
          const field = page.getByRole('textbox', { name: 'Nombre del espacio' });
          await field.fill('');
          await page.getByRole('button', { name: 'Guardar preferencias' }).click();
          await expect(field).toBeFocused();
          await expect(field).toHaveAccessibleDescription(/Escribe un nombre/);
          await expectAccessible(page);
        });

        test('modal: cancelar conserva el borrador', async ({ page }) => {
          const field = page.getByRole('textbox', { name: 'Nombre del espacio' });
          await field.fill('Otro nombre');
          await page.getByRole('button', { name: 'Descartar cambios' }).click();
          await expect(page.getByRole('dialog')).toBeVisible();
          await expectAccessible(page);
          await page.getByRole('button', { name: 'Seguir editando' }).click();
          await expect(field).toHaveValue('Otro nombre');
        });

        test('fallo al guardar, reintento y aviso', async ({ page }) => {
          const save = page.getByRole('button', { name: 'Guardar preferencias' });
          const fail = page.getByRole('checkbox', { name: 'Simular fallo al guardar' });
          await fail.check();
          await save.click();
          await expect(page.getByRole('alert')).toContainText('No se guardaron');
          await expectAccessible(page);

          await fail.uncheck();
          // Con teclado: en Safari, pulsar un botón con el puntero no le da el foco
          await page.getByRole('button', { name: 'Reintentar' }).press('Enter');
          await expect(page.getByRole('status')).toHaveText('Preferencias guardadas');
          await expect(save).toBeFocused();
          await expectAccessible(page);
        });
      });
    }
  });
}

test('a 320 px nada se desborda en horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const name of ['index', 'html', 'react', 'vue', 'tema']) {
    await page.goto(`/${name}.html`);
    await expect(page.getByLabel('Modo')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), name).toBeLessThanOrEqual(320);
  }
});

test('movimiento reducido: sin transiciones', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/html.html');
  await expect(page.locator('.ds-button').first()).toHaveCSS('transition-duration', '0s');
});

test('colores forzados: cada control conserva un límite o una marca visible', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'solo Chromium simula forced-colors con la paleta del sistema');
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/html.html');
  const styles = await page.evaluate(() => {
    const css = (selector: string) => getComputedStyle(document.querySelector(selector)!);
    return {
      page: css('body').backgroundColor,
      quiet: css('.ds-button[data-emphasis="quiet"]').borderTopColor,
      primary: css('.ds-button[data-emphasis="primary"]').backgroundColor,
      secondary: css('.ds-button[data-emphasis="secondary"]').backgroundColor,
      native: ['.ds-checkbox', '.ds-radio', '.ds-switch__control', '.ds-select'].map((s) => css(s).appearance),
      banner: css('.ds-banner').borderTopColor,
      tooltip: css('.ds-tooltip').borderTopStyle,
      snackbar: css('.ds-snackbar').borderTopStyle,
    };
  });
  expect(styles.quiet).not.toBe(styles.page);
  expect(styles.banner).not.toBe(styles.page);
  expect(styles.primary).not.toBe(styles.secondary);
  expect(styles.native).toEqual(['auto', 'auto', 'auto', 'auto']);
  expect([styles.tooltip, styles.snackbar]).toEqual(['solid', 'solid']);
});

test('mensajes con formato: se leen como una frase, no en columnas', async ({ page }) => {
  await page.goto('/html.html');
  const displays = await page.evaluate(() => ['.ds-banner__message', '.ds-field__error'].map((selector) => {
    const el = document.querySelector<HTMLElement>(selector)!;
    el.innerHTML = 'Antes <strong>medio</strong> después';
    return [getComputedStyle(el).display, getComputedStyle(el.querySelector('strong')!).display];
  }));
  expect(displays).toEqual([['block', 'inline'], ['block', 'inline']]);
});
