import { expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { ParadasDelCuestionario, type EstadoDeParada } from './ParadasDelCuestionario';

const armar = (paradas: EstadoDeParada[], actual = 1) => (
  <ParadasDelCuestionario tema="JavaScript" posicion="Pregunta 2 de 3" descripcion="1 correcta, 1 incorrecta, 1 sin responder" paradas={paradas} actual={actual} />
);

it('dice con texto dónde está y cómo viene', async () => {
  await render(armar(['correcta', 'incorrecta', 'pendiente']));
  await expect.element(page.getByText('JavaScript')).toBeVisible();
  await expect.element(page.getByText('Pregunta 2 de 3')).toBeVisible();
  await expect.element(page.getByRole('img', { name: '1 correcta, 1 incorrecta, 1 sin responder' })).toBeVisible();
});

it('marca una sola parada como actual y pone un signo distinto en acierto y error', async () => {
  const { container } = await render(armar(['correcta', 'incorrecta', 'pendiente']));
  const paradas = [...container.querySelectorAll('[data-estado]')];
  expect(paradas.map((p) => p.hasAttribute('data-actual'))).toEqual([false, true, false]);
  const signos = paradas.map((p) => p.querySelector('path')?.getAttribute('d'));
  expect(signos[0]).toBeTruthy();
  expect(signos[1]).toBeTruthy();
  expect(signos[0]).not.toBe(signos[1]);
  expect(signos[2]).toBeUndefined();
});

it('con 33 preguntas respondidas a 360 px entra sin que las paradas se pisen', async () => {
  await page.viewport(360, 640);
  const { container } = await render(armar(Array.from({ length: 33 }, () => 'correcta' as const), 12));
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(360);
  const cajas = [...container.querySelectorAll('[data-estado] > span')].map((p) => p.getBoundingClientRect());
  expect(cajas).toHaveLength(33);
  const pisadas = cajas.flatMap((a, i) => cajas.slice(i + 1).filter((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom));
  expect(pisadas).toEqual([]);
});
