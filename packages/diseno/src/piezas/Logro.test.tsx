import { expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Logro } from './Logro';

it('cuenta el logro con texto y dibuja una marca por pregunta, con otra forma si se falló', async () => {
  const { container } = await render(<Logro tema="html" titulo="HTML completo" texto="Acertaste 2 de 3." marcas={['correcta', 'incorrecta', 'correcta']} />);
  await expect.element(page.getByRole('heading', { name: 'HTML completo' })).toBeVisible();
  await expect.element(page.getByText('Acertaste 2 de 3.')).toBeVisible();
  const radios = [...container.querySelectorAll('[data-marca]')].map((m) => m.getAttribute('r'));
  expect(radios).toHaveLength(3);
  expect(radios[0]).toBe(radios[2]);
  expect(radios[0]).not.toBe(radios[1]);
  expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
});

it('el distintivo mide lo mismo con 10 preguntas que con 33', async () => {
  const anchos = [];
  for (const cantidad of [10, 33]) {
    const { container, unmount } = await render(<Logro tema="java" titulo="x" texto="x" marcas={Array.from({ length: cantidad }, () => 'correcta' as const)} />);
    anchos.push(container.querySelector('[data-parte="distintivo"]')!.getBoundingClientRect().width);
    await unmount();
  }
  expect(anchos[0]).toBeGreaterThan(30);
  expect(anchos[1]).toBeCloseTo(anchos[0]!, 0);
});

it('con 33 preguntas a 360 px las marcas siguen midiendo lo suficiente para distinguirlas', async () => {
  await page.viewport(360, 640);
  const { container } = await render(<Logro tema="java" titulo="x" texto="x" marcas={Array.from({ length: 33 }, (_, i) => (i % 5 ? 'correcta' as const : 'incorrecta' as const))} />);
  const cajas = [...container.querySelectorAll('[data-marca]')].map((m) => m.getBoundingClientRect());
  expect(cajas).toHaveLength(33);
  expect(Math.min(...cajas.map((c) => c.width))).toBeGreaterThanOrEqual(12);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(360);
});
