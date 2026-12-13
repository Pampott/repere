import { expect, test } from '@playwright/test';
import { ouvrir, type Theme } from './outils';

const sections = ['boutons', 'formulaires', 'retours', 'conteneurs', 'navigation'];

for (const theme of ['clair', 'sombre'] as Theme[]) {
  test.describe(`captures, thème ${theme}`, () => {
    for (const id of sections) {
      test(`section ${id}`, async ({ page }) => {
        await ouvrir(page, theme);
        await expect(page.locator(`section:has(> h2#${id})`)).toHaveScreenshot(`${id}-${theme}.png`);
      });
    }

    test('en-tête et colonne latérale', async ({ page }) => {
      await ouvrir(page, theme);
      await expect(page.locator('.rp-gabarit__haut')).toHaveScreenshot(`haut-${theme}.png`);
      await expect(page.locator('.rp-gabarit__lateral')).toHaveScreenshot(`lateral-${theme}.png`);
    });

    test('états : erreurs de formulaire et modale', async ({ page }) => {
      await ouvrir(page, theme);
      await page.getByRole('button', { name: 'Envoyer le formulaire' }).click();
      await page.mouse.move(0, 0);
      await expect(page.locator('section:has(> h2#formulaires)')).toHaveScreenshot(`formulaires-erreurs-${theme}.png`);
      await page.getByRole('button', { name: 'Supprimer l’adresse' }).click();
      await expect(page.getByRole('dialog')).toHaveScreenshot(`modale-danger-${theme}.png`);
    });
  });
}
