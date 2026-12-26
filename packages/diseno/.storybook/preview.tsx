import type { Preview } from '@storybook/react-vite';
import '../src/estilos/index.css';

const preview: Preview = {
  globalTypes: {
    tema: {
      description: 'Tema',
      toolbar: {
        title: 'Tema',
        icon: 'contrast',
        items: [
          { value: 'sistema', title: 'Tema: el del sistema' },
          { value: 'claro', title: 'Tema: claro' },
          { value: 'oscuro', title: 'Tema: oscuro' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { tema: 'sistema' },
  parameters: {
    layout: 'fullscreen',
    options: { storySort: { order: ['Valores', 'Piezas'] } },
    a11y: {
      // 'error' hace fallar las pruebas del catálogo; no es solo un aviso en el panel.
      test: 'error',
      // axe trae apagada la regla del tamaño mínimo de WCAG 2.2.
      config: { rules: [{ id: 'target-size', enabled: true }] },
    },
  },
  decorators: [
    (Story, { globals, parameters }) => {
      const raiz = document.documentElement;
      const tema: unknown = globals.tema;
      if (tema === 'claro' || tema === 'oscuro') raiz.dataset.tema = tema;
      else delete raiz.dataset.tema;
      raiz.lang = parameters.idioma === 'en' ? 'en' : 'es';
      return <Story />;
    },
  ],
};

export default preview;
