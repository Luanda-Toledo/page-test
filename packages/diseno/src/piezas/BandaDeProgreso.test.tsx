import { expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { BandaDeProgreso } from './BandaDeProgreso';

const medir = async (hechas: number, total: number) => {
  const { container, unmount } = await render(<BandaDeProgreso titulo="Tu progreso" hechas={hechas} total={total} texto="x" />);
  const riel = container.querySelector('[data-parte="riel"]')!.getBoundingClientRect().width;
  const hecho = container.querySelector('[data-parte="hecho"]')!.getBoundingClientRect().width;
  await unmount();
  return hecho / riel;
};

it('tiene título, texto y acción', async () => {
  await render(<BandaDeProgreso titulo="Tu progreso" nota="Es un ejemplo." hechas={22} total={164} texto="22 de 164 preguntas respondidas"><a href="/js">Seguir</a></BandaDeProgreso>);
  const region = page.getByRole('region', { name: 'Tu progreso' });
  await expect.element(region).toMatchTextContent('22 de 164 preguntas respondidas');
  await expect.element(region).toMatchTextContent('Es un ejemplo.');
  await expect.element(region.getByRole('link', { name: 'Seguir' })).toBeVisible();
});

it('la línea mide lo que se avanzó', async () => {
  expect(await medir(0, 164)).toBe(0);
  expect(await medir(41, 164)).toBeCloseTo(0.25, 2);
  expect(await medir(164, 164)).toBeCloseTo(1, 2);
});

it('no se sale de la línea si no hay preguntas o si llegan datos de más', async () => {
  expect(await medir(0, 0)).toBe(0);
  expect(await medir(200, 164)).toBeCloseTo(1, 2);
});

it('lo avanzado no tapa la parada de salida', async () => {
  const { container } = await render(<BandaDeProgreso titulo="x" hechas={82} total={164} texto="x" />);
  const riel = container.querySelector('[data-parte="riel"]')!;
  const hecho = container.querySelector('[data-parte="hecho"]')!;
  expect(Number(getComputedStyle(riel, '::before').zIndex)).toBeGreaterThan(Number(getComputedStyle(hecho).zIndex));
});

it('con una sola hecha ya se ve el avance, y con una sola por hacer no parece completo', async () => {
  await page.viewport(360, 640);
  for (const [hechas, borde] of [[1, 'left'], [163, 'right']] as const) {
    const { container, unmount } = await render(<BandaDeProgreso titulo="x" hechas={hechas} total={164} texto="x" />);
    const riel = container.querySelector('[data-parte="riel"]')!.getBoundingClientRect();
    const hecho = container.querySelector('[data-parte="hecho"]')!.getBoundingClientRect();
    // Las paradas miden 28 px: separadas más que eso, se ven las dos enteras.
    expect(Math.abs(hecho.right - riel[borde])).toBeGreaterThan(28);
    await unmount();
  }
});
