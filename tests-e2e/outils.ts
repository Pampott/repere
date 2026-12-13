import type { Page } from '@playwright/test';

export type Theme = 'clair' | 'sombre';

/** Ouvre la démo dans le thème voulu, polices chargées. */
export async function ouvrir(page: Page, theme: Theme = 'clair') {
  await page.goto('/');
  await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
  await page.getByRole('heading', { level: 1 }).waitFor();
  await page.evaluate(() => document.fonts.ready);
}

/** Attend la fin des animations finies (fondus, apparition de la modale) ; ignore les rotations infinies. */
export async function animationsTerminees(page: Page) {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getTiming().iterations !== Infinity)
        .map((a) => a.finished),
    ),
  );
}
