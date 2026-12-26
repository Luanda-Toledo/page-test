import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: '@storybook/react-vite',
  core: { disableTelemetry: true, disableWhatsNewNotifications: true },
  // El fondo lo pone el tema: el selector de fondos de Storybook lo taparía.
  features: { backgrounds: false },
  staticDirs: [{ from: '../logo', to: '/logo' }],
};

export default config;
