import { expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { seLee } from '../pruebas/pantalla';
import { RachaSemanal } from './RachaSemanal';

const armar = (hoyPracticado: boolean) => (
  <RachaSemanal
    titulo="Tu racha llegó a 1 día."
    texto="Hoy podés empezar otra."
    dias={[
      { rotulo: 'L', descripcion: 'lunes: practicaste', practicado: true },
      { rotulo: 'M', descripcion: 'martes: sin práctica', practicado: false },
      { rotulo: 'Hoy', descripcion: 'miércoles, hoy', practicado: hoyPracticado, hoy: true },
    ]}
  />
);

it('cada día se lee con su nombre completo y lo que pasó, sin repetir la inicial', async () => {
  await render(armar(false));
  await expect.element(page.getByRole('region', { name: 'Tu racha llegó a 1 día.' })).toBeVisible();
  const leido = page.getByRole('listitem').elements().map((dia) => [...dia.children].filter(seLee).map((e) => e.textContent).join(''));
  expect(leido).toEqual(['lunes: practicaste', 'martes: sin práctica', 'miércoles, hoy']);
});

it.each([true, false])('dice cuál es hoy, con hoy practicado: %s', async (practicado) => {
  const { container } = await render(armar(practicado));
  const dias = page.getByRole('listitem').elements();
  expect(dias.map((d) => d.getAttribute('aria-current'))).toEqual([null, null, 'date']);
  expect(container.querySelectorAll('[data-parte="tilde"]')).toHaveLength(practicado ? 2 : 1);
  await expect.element(page.getByText('Hoy', { exact: true })).toBeVisible();
});
