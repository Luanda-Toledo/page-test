import { expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Campo } from './Campo';
import { LineaDeTema } from './LineaDeTema';

it('es un enlace cuyo nombre dice el tema, la cantidad y el avance, separados', async () => {
  await render(
    <Campo><LineaDeTema href="/css" tema="css" nombre="CSS" cantidad="10 preguntas" avance="Completo, 7 correctas" estado="completo" /></Campo>,
  );
  await expect.element(page.getByRole('link', { name: 'CSS 10 preguntas Completo, 7 correctas', exact: true })).toHaveAttribute('href', '/css');
});

it('cada estado tiene otra forma, no solo otro color', async () => {
  const formas = [];
  for (const estado of ['sin-empezar', 'en-curso', 'completo'] as const) {
    const { container, unmount } = await render(
      <Campo><LineaDeTema href="/" tema="java" nombre="Java" cantidad="33" avance="x" estado={estado} /></Campo>,
    );
    formas.push(container.querySelector('[data-parte="parada"]')!.innerHTML.replace(/(fill|stroke|class)="[^"]*"/g, ''));
    await unmount();
  }
  expect(new Set(formas).size).toBe(3);
});

it('el foco se dibuja dentro del renglón, donde el color contrasta con el campo', async () => {
  await render(<Campo><LineaDeTema href="/" tema="java" nombre="Java" cantidad="33" avance="x" estado="completo" /></Campo>);
  await userEvent.tab();
  const { outlineStyle, outlineOffset, outlineWidth } = getComputedStyle(page.getByRole('link').element());
  expect(outlineStyle).toBe('solid');
  expect(parseFloat(outlineOffset) + parseFloat(outlineWidth)).toBeLessThanOrEqual(0);
});
