// Lo que jsdom no puede comprobar: tamaños, capa superior, fondo inerte y foco real.
import { expect, test } from '@playwright/test';

for (const framework of ['react', 'vue']) {
  test.describe(framework, () => {
    test.beforeEach(({ page }) => page.goto(`/e2e/fixtures/${framework}.html`));

    for (const width of [1280, 320]) {
      test(`IconButton dentro de un Block a ${width} px: sigue siendo un cuadrado de 44 px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 720 });
        for (const name of ['Icono en el cuerpo', 'Icono en el pie']) {
          const box = await page.getByRole('button', { name }).boundingBox();
          expect([box?.width, box?.height], name).toEqual([44, 44]);
        }
      });
    }

    for (const [trigger, title] of [['Abrir montado', 'Montado'], ['Abrir condicional', 'Condicional']] as const) {
      test.describe(`Modal · ${title}`, () => {
        test('atrapa el foco y lo devuelve al disparador con Escape', async ({ page }) => {
          const opener = page.getByRole('button', { name: trigger });
          await opener.click();
          const dialog = page.getByRole('dialog', { name: title });
          await expect(dialog.getByRole('button', { name: 'Cancelar' })).toBeFocused();

          // El foco puede pasar por el navegador (body), pero nunca por la página de detrás.
          for (let i = 0; i < 16; i++) {
            await page.keyboard.press(i < 8 ? 'Tab' : 'Shift+Tab');
            expect(await page.evaluate(() => {
              const active = document.activeElement;
              return active === document.body || Boolean(active?.closest('dialog'));
            })).toBe(true);
          }

          // Fuera de «Con ayuda»: con la ayuda abierta, el primer Escape la cierra a ella
          await dialog.getByRole('button', { name: 'Cancelar' }).focus();
          await page.keyboard.press('Escape');
          await expect(dialog).toBeHidden();
          await expect(opener).toBeFocused();
          await expect(page.getByTestId('reasons')).toHaveText('escape');
        });

        test('el aviso se ve sobre el modal, se puede cerrar y sobrevive al modal', async ({ page }) => {
          await page.getByRole('button', { name: trigger }).click();
          const dialog = page.getByRole('dialog', { name: title });
          const status = page.getByRole('status');
          const close = page.getByRole('button', { name: 'Cerrar aviso' });

          await dialog.getByRole('button', { name: 'Avisar' }).click();
          await expect(status).toHaveText('Aviso');
          await close.click(); // falla si algo lo tapa o está inerte
          await expect(status).toBeEmpty();
          await expect(dialog).toBeVisible();

          await dialog.getByRole('button', { name: 'Avisar' }).click();
          await dialog.getByRole('button', { name: 'Cancelar' }).click();
          await expect(dialog).toBeHidden();
          await expect(status).toHaveText('Aviso');
          await close.click();
          await expect(status).toBeEmpty();
        });
      });
    }

    for (const corner of [{ top: '0', left: '0' }, { bottom: '0', right: '0' }]) {
      test(`Tooltip en la esquina ${Object.keys(corner).join('-')}: se recoloca sin salirse`, async ({ page }) => {
        await page.getByRole('button', { name: 'Abrir montado' }).click();
        const help = page.getByRole('button', { name: 'Con ayuda' });
        await help.evaluate((el, style) => Object.assign(el.style, { position: 'fixed', ...style }), corner);
        await help.hover();
        await expect(page.getByRole('tooltip')).toBeInViewport({ ratio: 1 });
      });
    }

    test('Tooltip dentro de un modal: se ve entero y Escape cierra solo la ayuda', async ({ page }) => {
      await page.getByRole('button', { name: 'Abrir montado' }).click();
      const dialog = page.getByRole('dialog', { name: 'Montado' });
      const help = dialog.getByRole('button', { name: 'Con ayuda' });
      const tip = page.getByRole('tooltip');
      await help.hover();
      await expect(tip).toBeVisible();
      await expect(tip).toBeInViewport({ ratio: 1 });
      // visible de verdad: nada la recorta ni la tapa
      expect(await tip.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return [[r.left + 4, r.top + 4], [r.right - 4, r.bottom - 4]].every(([x, y]) => el.contains(document.elementFromPoint(x!, y!)));
      })).toBe(true);
      await page.keyboard.press('Escape');
      await expect(tip).toBeHidden();
      // Si Escape hubiera llegado al modal, el primer motivo sería «escape»
      await dialog.getByRole('button', { name: 'Cancelar' }).click();
      await expect(dialog).toBeHidden();
      await expect(page.getByTestId('reasons')).toHaveText('cancel');
    });
  });
}
