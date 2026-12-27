import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  // Configuration Vite à part : celle de la racine construit la bibliothèque et laisse React externe.
  framework: { name: '@storybook/react-vite', options: { builder: { viteConfigPath: '.storybook/vite.config.ts' } } },
  storySorts: [
    [
      'Introduction',
      'Fondations',
      'Boutons et liens',
      'Formulaires',
      'Retours et statut',
      'Conteneurs',
      'Navigation',
      'Superpositions',
      'Mise en page',
    ],
  ],
  core: { disableTelemetry: true },
};

export default config;
