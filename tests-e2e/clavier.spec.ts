import { expect, test } from '@playwright/test';
import { ouvrir } from './outils';

test('le lien d’évitement est le premier arrêt et mène au contenu', async ({ page }) => {
  await ouvrir(page);
  await page.keyboard.press('Tab');
  const evitement = page.getByRole('link', { name: 'Aller au contenu' });
  await expect(evitement).toBeFocused();
  await expect(evitement).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});

test('le focus est toujours visible (anneau de focus)', async ({ page }) => {
  await ouvrir(page);
  for (const nom of ['Valider', 'Retour']) {
    const bouton = page.getByRole('button', { name: nom, exact: true });
    await bouton.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(bouton).toBeFocused();
    const ombre = await bouton.evaluate((e) => getComputedStyle(e).boxShadow);
    expect(ombre).not.toBe('none');
  }
});

test('modale danger : focus sur Annuler, piégé, Échap rend le focus', async ({ page }) => {
  await ouvrir(page);
  const declencheur = page.getByRole('button', { name: 'Supprimer l’adresse' });
  await declencheur.click();
  const dialogue = page.getByRole('dialog', { name: 'Supprimer cette adresse ?' });
  await expect(dialogue.getByRole('button', { name: 'Annuler' })).toBeFocused();
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('dialog') || document.activeElement === document.body)).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialogue).toBeHidden();
  await expect(declencheur).toBeFocused();
});

test('onglets : flèches et tabindex itinérant', async ({ page }) => {
  await ouvrir(page);
  await page.getByRole('tab', { name: 'Livraison' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Retours' })).toBeFocused();
  await expect(page.getByRole('tabpanel')).toContainText('Retours gratuits');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('tabpanel')).toBeFocused();
});

test('tableau : le tri s’annonce et la zone défile au clavier', async ({ page }) => {
  await ouvrir(page);
  await page.getByRole('button', { name: 'Quantité' }).click();
  await expect(page.getByRole('columnheader', { name: 'Quantité' })).toHaveAttribute('aria-sort', 'ascending');
  await expect(page.getByRole('status').filter({ hasText: 'Trié par quantité' })).toHaveCount(1);
  await expect(page.getByRole('region', { name: 'Votre commande' })).toHaveAttribute('tabindex', '0');
});
