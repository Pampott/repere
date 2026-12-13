import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { animationsTerminees, ouvrir, type Theme } from './outils';

const normes = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

for (const theme of ['clair', 'sombre'] as Theme[]) {
  test.describe(`thème ${theme}`, () => {
    test('aucune violation axe, contraste compris', async ({ page }) => {
      await ouvrir(page, theme);
      await animationsTerminees(page);
      const r = await new AxeBuilder({ page }).withTags(normes).analyze();
      expect(r.violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
    });

    test('aucune violation avec les erreurs de formulaire affichées', async ({ page }) => {
      await ouvrir(page, theme);
      await page.getByRole('button', { name: 'Envoyer le formulaire' }).click();
      await expect(page.getByRole('group', { name: /Le formulaire contient 2 erreurs/ })).toBeFocused();
      await animationsTerminees(page);
      const r = await new AxeBuilder({ page }).withTags(normes).analyze();
      expect(r.violations.map((v) => v.id)).toEqual([]);
    });

    test('aucune violation avec la modale ouverte', async ({ page }) => {
      await ouvrir(page, theme);
      await page.getByRole('button', { name: 'Supprimer l’adresse' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      // axe lit les couleurs calculées : mesurer pendant le fondu donnerait de faux défauts de contraste.
      await animationsTerminees(page);
      const r = await new AxeBuilder({ page }).include('dialog').withTags(normes).analyze();
      expect(r.violations.map((v) => v.id)).toEqual([]);
    });
  });
}

test('pas de défilement horizontal (WCAG 1.4.10)', async ({ page }) => {
  await ouvrir(page);
  const deborde = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(deborde).toBe(false);
});

test('mouvement réduit : l’indicateur ne tourne plus et son texte devient visible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ouvrir(page);
  const animations = await page.locator('.rp-tourne').evaluateAll((els) => els.map((e) => getComputedStyle(e).animationName));
  expect(animations.length).toBeGreaterThan(0);
  expect(new Set(animations)).toEqual(new Set(['none']));
  await expect(page.getByText('Chargement des commandes…')).toBeVisible();
});
