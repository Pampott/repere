import axe from 'axe-core';
import { expect } from 'vitest';

/** Lance axe sur le rendu. Le contraste demande un vrai moteur de rendu : il est vérifié dans le navigateur (Playwright). */
export async function sansViolation(conteneur: HTMLElement) {
  const r = await axe.run(conteneur, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
  const resume = r.violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.html).join(' | ')}`);
  expect(resume).toEqual([]);
}
