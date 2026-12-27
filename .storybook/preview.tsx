import type { Decorator, Preview } from '@storybook/react-vite';
import { useLayoutEffect } from 'react';
import '@fontsource/fraunces/600.css';
import '@fontsource/atkinson-hyperlegible-next/400.css';
import '@fontsource/atkinson-hyperlegible-next/500.css';
import '@fontsource/atkinson-hyperlegible-next/600.css';
import '@fontsource/atkinson-hyperlegible-next/700.css';
import '@fontsource/atkinson-hyperlegible-mono/400.css';
import '@fontsource/atkinson-hyperlegible-mono/600.css';
import '../dist/repere.css';
import './preview.css';

// Les stories sont centrées. `parameters.cadre` règle leur largeur : « ajuste » (celle du composant, par défaut),
// « large » (composants qui remplissent leur conteneur) ou « plein » (toute la page).
// Le thème se pose sur <html> : c'est là que les jetons sont déclarés (voir le README).
const AvecTheme: Decorator = (Story, { globals, parameters, viewMode }) => {
  const theme = String(globals.theme);
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return (
    <div className={viewMode === 'docs' ? 'sb-repere' : 'sb-repere sb-repere--seule'}>
      <div className={`sb-cadre sb-cadre--${parameters.cadre ?? 'ajuste'}`}>
        <Story />
      </div>
    </div>
  );
};

const preview: Preview = {
  tags: ['autodocs'],
  decorators: [AvecTheme],
  initialGlobals: { theme: 'clair' },
  globalTypes: {
    theme: {
      description: 'Thème de Repère',
      toolbar: {
        title: 'Thème',
        icon: 'contrast',
        dynamicTitle: true,
        items: [
          { value: 'clair', title: 'Clair', icon: 'sun' },
          { value: 'sombre', title: 'Sombre', icon: 'moon' },
        ],
      },
    },
  },
  parameters: {
    layout: 'fullscreen',
    backgrounds: { disable: true },
    controls: { expanded: true, sort: 'requiredFirst' },
    a11y: { options: { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } },
  },
};

export default preview;
