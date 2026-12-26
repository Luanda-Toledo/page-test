import { expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { EnlaceDeSaltar } from './EnlaceDeSaltar';

it('está fuera de la vista, aparece con el primer Tab y lleva el foco al contenido', async () => {
  await render(
    <>
      <EnlaceDeSaltar href="#contenido">Ir al contenido</EnlaceDeSaltar>
      <main id="contenido" tabIndex={-1}>Hola</main>
    </>,
  );
  const enlace = page.getByRole('link', { name: 'Ir al contenido' });
  expect(enlace.element().getBoundingClientRect().bottom).toBeLessThanOrEqual(0);
  await userEvent.tab();
  await expect.element(enlace).toHaveFocus();
  expect(enlace.element().getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
  await userEvent.keyboard('{Enter}');
  await expect.element(page.getByRole('main')).toHaveFocus();
});
