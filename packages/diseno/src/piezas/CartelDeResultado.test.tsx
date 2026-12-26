import { createRef } from 'react';
import { expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { CartelDeResultado } from './CartelDeResultado';

it('es una región con el veredicto como título y el motivo adentro', async () => {
  await render(<CartelDeResultado titulo="No es esa. La correcta es la A."><p>El DOM es un árbol.</p></CartelDeResultado>);
  const region = page.getByRole('region', { name: 'No es esa. La correcta es la A.' });
  await expect.element(region.getByRole('heading', { level: 2 })).toMatchTextContent('No es esa. La correcta es la A.');
  await expect.element(region).toMatchTextContent('El DOM es un árbol.');
});

it('la pantalla puede llevar el foco al veredicto, que no agrega una parada al Tab', async () => {
  const titulo = createRef<HTMLHeadingElement>();
  await render(<><CartelDeResultado titulo="Correcto." refTitulo={titulo}><p>x</p></CartelDeResultado><button type="button">Seguir</button></>);
  await userEvent.click(page.getByText('x'));
  titulo.current?.focus();
  await expect.element(page.getByRole('heading', { name: 'Correcto.' })).toHaveFocus();
  titulo.current?.blur();
  expect(titulo.current?.tabIndex).toBe(-1);
});
