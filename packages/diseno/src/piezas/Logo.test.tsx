import { expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Logo } from './Logo';

it('con etiqueta es una imagen con nombre', async () => {
  await render(<Logo etiqueta="Infotest" />);
  await expect.element(page.getByRole('img', { name: 'Infotest', exact: true })).toBeVisible();
});

it('sin etiqueta no lo lee el lector de pantalla', async () => {
  const { container } = await render(<Logo />);
  expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  expect(page.getByRole('img').elements()).toHaveLength(0);
});

it('la "i" y las otras siete letras están dibujadas: se lee Infotest y no "nfotest"', async () => {
  const { container } = await render(<Logo />);
  const palo = container.querySelector('[data-parte="i"]')!.getBoundingClientRect();
  const punto = container.querySelector('[data-parte="punto"]')!.getBoundingClientRect();
  const letras = container.querySelector('[data-parte="letras"]')!.getBoundingClientRect();
  expect(palo.width).toBeGreaterThan(0);
  expect(palo.right).toBeLessThan(letras.left);
  expect(punto.bottom).toBeLessThanOrEqual(palo.top);
});

it('en un solo color usa el del texto que lo rodea', async () => {
  const { container } = await render(<div style={{ color: 'rgb(1, 2, 3)' }}><Logo variante="simbolo" unColor /></div>);
  const partes = [...container.querySelectorAll('[data-parte]')].map((p) => getComputedStyle(p));
  expect(partes).toHaveLength(3);
  expect(partes.every((e) => e.fill === 'rgb(1, 2, 3)' || e.stroke === 'rgb(1, 2, 3)')).toBe(true);
});
