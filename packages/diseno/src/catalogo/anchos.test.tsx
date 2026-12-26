import { composeStories, setProjectAnnotations } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import preview from '../../.storybook/preview';
import { contrastesDeTexto, textosDe } from '../pruebas/pantalla';

const proyecto = setProjectAnnotations([preview]);
beforeAll(proyecto.beforeAll);
afterEach(() => { document.documentElement.style.fontSize = ''; });
afterAll(() => page.viewport(1280, 800));

const archivos = import.meta.glob<Parameters<typeof composeStories>[0]>('../**/*.stories.tsx', { eager: true });
const ejemplos = Object.entries(archivos).flatMap(([ruta, archivo]) =>
  Object.entries<ComponentType>(composeStories(archivo)).map(([nombre, Ejemplo]) => [`${ruta.split('/').at(-1)?.split('.')[0]} / ${nombre}`, Ejemplo] as const),
);

it('encuentra los ejemplos del catálogo', () => {
  expect(ejemplos.length).toBeGreaterThan(50);
});

/** Pares de textos que se pisan más de 2 px. */
function pisados(raiz: Element): string[] {
  const textos = textosDe(raiz);
  return textos.flatMap((a, i) =>
    textos.slice(i + 1)
      .filter((b) => a.zonas.some((p) => b.zonas.some((q) =>
        Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 2 + alturaSobrante(a.elemento) + alturaSobrante(b.elemento))))
      .map((b) => `"${a.texto}" y "${b.texto}"`),
  );
}
/** El rectángulo de un renglón es más alto que la letra: con interlíneas chicas, dos seguidos se tocan sin pisarse. */
const alturaSobrante = (e: Element) => parseFloat(getComputedStyle(e).fontSize) * 0.2;

describe.each([[360, '100%'], [768, '100%'], [1280, '100%'], [360, '200%']] as const)('a %i px con la letra al %s', (ancho, letra) => {
  it.each(ejemplos)('%s entra a lo ancho, con todos los textos a la vista y sin pisarse, y lo que se toca mide 44 px o más', async (_, Ejemplo) => {
    await page.viewport(ancho, 800);
    document.documentElement.style.fontSize = letra;
    const { container } = await render(<Ejemplo />);
    await document.fonts.ready;
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(ancho);
    expect(pisados(container)).toEqual([]);

    const medidos = await contrastesDeTexto(container);
    expect(medidos.filter((t) => t.razon < 4.5).map((t) => `${t.texto}: ${t.razon.toFixed(2)}`), 'textos por debajo de 4,5; 0 es que alguna letra no se ve').toEqual([]);

    // En las opciones se toca todo el renglón, que es la etiqueta del radio.
    const tocables = [...container.querySelectorAll('a, button, label')].map((e) => e.getBoundingClientRect());
    expect(tocables.filter((c) => c.width < 44 || c.height < 44)).toEqual([]);
  });
});
