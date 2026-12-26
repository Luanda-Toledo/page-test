import { expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Campo } from './Campo';

it('muestra lo que recibe sobre el color de la marca, distinto del fondo de la página', async () => {
  await render(<Campo><p>Hola</p></Campo>);
  await expect.element(page.getByText('Hola')).toBeVisible();
  const { backgroundColor } = getComputedStyle(page.getByText('Hola').element().parentElement!);
  expect(backgroundColor).toBe('rgb(17, 38, 77)');
  expect(backgroundColor).not.toBe(getComputedStyle(document.body).backgroundColor);
});
