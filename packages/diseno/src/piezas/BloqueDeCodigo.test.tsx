import { expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { BloqueDeCodigo } from './BloqueDeCodigo';

it('muestra el código como texto, con sus renglones y sin interpretarlo', async () => {
  const codigo = '<ul>\n  <li>Inicio</li>\n</ul>';
  const { container } = await render(<BloqueDeCodigo codigo={codigo} etiqueta="Ejemplo" leyenda="El ul es el padre." />);
  expect(container.querySelector('code')!.textContent).toBe(codigo);
  expect(container.querySelector('li')).toBeNull();
  await expect.element(page.getByRole('figure')).toMatchTextContent('El ul es el padre.');
});

it('un renglón largo se recorre con el teclado, sin ensanchar la página', async () => {
  await page.viewport(360, 640);
  await render(<BloqueDeCodigo codigo={'x'.repeat(200)} etiqueta="Ejemplo largo" />);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(360);
  const bloque = page.getByRole('group', { name: 'Ejemplo largo' });
  await userEvent.tab();
  await expect.element(bloque).toHaveFocus();
  await userEvent.keyboard('{ArrowRight}');
  await expect.poll(() => bloque.element().scrollLeft).toBeGreaterThan(0);
});
