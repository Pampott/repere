import { defineConfig, devices } from '@playwright/test';

/**
 * Non-régression dans un vrai navigateur, sur la page de démonstration :
 * accessibilité (axe, contraste compris), clavier, mouvement réduit et captures d'écran.
 * Les captures de référence sont par plateforme : celles de Linux (CI) sont versionnées,
 * celles de macOS restent locales (voir .gitignore).
 */
export default defineConfig({
  testDir: 'tests-e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  snapshotPathTemplate: '{testDir}/captures/{projectName}/{arg}-{platform}{ext}',
  expect: { toHaveScreenshot: { animations: 'disabled', caret: 'hide', maxDiffPixelRatio: 0.002 } },
  use: { baseURL: 'http://localhost:5186', trace: 'retain-on-failure', locale: 'fr-FR' },
  projects: [
    { name: 'bureau', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } } },
    { name: 'mobile', use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 }, hasTouch: true } },
  ],
  webServer: {
    command: 'npx vite --config vite.demo.config.ts',
    url: 'http://localhost:5186',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
