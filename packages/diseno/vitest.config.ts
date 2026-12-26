import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Usa el Chrome instalado: no hace falta descargar otro navegador.
const chrome = (opciones: Parameters<typeof playwright>[0] = {}) =>
  playwright({
    launchOptions: { channel: 'chrome' },
    contextOptions: { colorScheme: 'light', reducedMotion: 'reduce', ...opciones.contextOptions },
  });
const navegador = { enabled: true, headless: true, screenshotFailures: false, provider: chrome() } as const;
// Una lista nueva por proyecto: Vitest le escribe el nombre, y compartida quedaría repetido.
const enChrome = () => [{ browser: 'chromium' as const }];

export default defineConfig({
  test: {
    coverage: {
      include: ['src/piezas/*.tsx', 'valores/*.ts'],
      exclude: ['**/*.stories.tsx', '**/*.test.*', 'valores/generar.ts'],
      thresholds: { statements: 80, branches: 80, functions: 80, lines: 80 },
    },
    projects: [
      // vmThreads: con el modo normal, en Windows no arranca si la terminal se abrió en "c:" con minúscula.
      { test: { name: 'valores', environment: 'node', pool: 'vmThreads', include: ['valores/*.test.ts'] } },
      {
        test: {
          name: 'piezas',
          include: ['src/piezas/*.test.tsx', 'src/pruebas/*.test.tsx'],
          setupFiles: ['src/pruebas/preparar.ts'],
          browser: { ...navegador, instances: enChrome() },
        },
      },
      {
        // Los colores forzados de Windows reemplazan los de la página: los signos se tienen que seguir viendo.
        test: {
          name: 'forzados',
          include: ['src/piezas/visible.test.tsx'],
          setupFiles: ['src/pruebas/preparar.ts'],
          browser: {
            ...navegador,
            instances: [
              { browser: 'chromium', name: 'forzados-claro', provider: chrome({ contextOptions: { forcedColors: 'active' } }) },
              { browser: 'chromium', name: 'forzados-oscuro', provider: chrome({ contextOptions: { forcedColors: 'active', colorScheme: 'dark' } }) },
            ],
          },
        },
      },
      {
        test: {
          name: 'anchos',
          include: ['src/catalogo/*.test.tsx'],
          browser: { ...navegador, instances: enChrome() },
        },
      },
      {
        // Cada ejemplo del catálogo se abre con el sistema en claro y en oscuro, y axe tiene que dar limpio.
        plugins: [storybookTest({ configDir: '.storybook' })],
        test: {
          name: 'catalogo',
          setupFiles: ['src/catalogo/preparar.ts'],
          browser: {
            ...navegador,
            instances: [
              { browser: 'chromium', name: 'catalogo-claro' },
              { browser: 'chromium', name: 'catalogo-oscuro', provider: chrome({ contextOptions: { colorScheme: 'dark' } }) },
            ],
          },
        },
      },
    ],
  },
});
