import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { animationsTerminees, type Theme } from './outils';

// Les règles « best-practice » (un h1, des régions) visent une page entière, pas un composant isolé.
const normes = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

interface Entree {
  id: string;
  type: 'story' | 'docs';
}

for (const theme of ['clair', 'sombre'] as Theme[]) {
  test(`chaque story s’affiche sans violation axe, thème ${theme}`, async ({ page, request }) => {
    test.setTimeout(180_000);
    const index = (await (await request.get('/index.json')).json()) as { entries: Record<string, Entree> };
    const stories = Object.values(index.entries).filter((e) => e.type === 'story');
    expect(stories.length).toBeGreaterThan(50);

    const defauts: string[] = [];
    let courante = '';
    page.on('pageerror', (e) => defauts.push(`${courante} : ${e.message}`));
    for (const { id } of stories) {
      courante = id;
      // a11y.manual : sans lui, l'extension de Storybook lance aussi axe, et les deux analyses se bloquent si la machine est lente.
      await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};a11y.manual:!true`);
      await expect(page.locator('body'), id).toHaveClass(/sb-show-main/);
      await expect(page.locator('html'), id).toHaveAttribute('data-theme', theme);
      await page.evaluate(() => document.fonts.ready);
      await animationsTerminees(page);
      const { violations } = await new AxeBuilder({ page }).include('#storybook-root').withTags(normes).analyze();
      defauts.push(...violations.map((v) => `${id} : ${v.id} (${v.nodes.map((n) => n.target.join(' ')).join(' | ')})`));
    }
    expect(defauts).toEqual([]);
  });
}
