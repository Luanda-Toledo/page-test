import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { OpcionesDeRespuesta, type Opcion } from './OpcionesDeRespuesta';

const OPCIONES: Opcion[] = [
  { id: 'arbol', letra: 'A', texto: 'Un árbol.' },
  { id: 'lista', letra: 'B', texto: 'Una lista.' },
  { id: 'tabla', letra: 'C', texto: 'Una tabla hash.' },
];

function Pregunta({ alElegir }: { alElegir?: (id: string) => void }) {
  const [elegida, setElegida] = useState<string | null>(null);
  return (
    <>
      <OpcionesDeRespuesta
        leyenda="El DOM es:"
        opciones={OPCIONES}
        elegida={elegida}
        onElegir={(id) => { setElegida(id); alElegir?.(id); }}
      />
      <button type="button">Responder</button>
    </>
  );
}

it('es un grupo con nombre y una opción de radio por respuesta, ninguna marcada', async () => {
  await render(<Pregunta />);
  const grupo = page.getByRole('group', { name: 'El DOM es:' });
  const radios = grupo.getByRole('radio');
  expect(radios.elements()).toHaveLength(3);
  expect(radios.elements().filter((r) => (r as HTMLInputElement).checked)).toHaveLength(0);
  await expect.element(grupo.getByRole('radio', { name: 'A Un árbol.', exact: true })).toBeVisible();
});

it('el nombre del grupo puede ser el título que ya está en la pantalla', async () => {
  await render(<><h1 id="titulo">¿Qué es el DOM?</h1><OpcionesDeRespuesta idDelTitulo="titulo" opciones={OPCIONES} elegida={null} /></>);
  await expect.element(page.getByRole('group', { name: '¿Qué es el DOM?' })).toBeVisible();
});

it('se usa con teclado: Tab entra una vez, la barra elige, las flechas cambian y Tab sale', async () => {
  const alElegir = vi.fn();
  await render(<Pregunta alElegir={alElegir} />);
  await userEvent.tab();
  await expect.element(page.getByRole('radio', { name: 'A Un árbol.' })).toHaveFocus();
  await userEvent.keyboard(' ');
  await expect.element(page.getByRole('radio', { name: 'A Un árbol.' })).toBeChecked();
  await userEvent.keyboard('{ArrowDown}');
  await expect.element(page.getByRole('radio', { name: 'B Una lista.' })).toBeChecked();
  await expect.element(page.getByRole('radio', { name: 'A Un árbol.' })).not.toBeChecked();
  expect(alElegir.mock.calls).toEqual([['arbol'], ['lista']]);
  await userEvent.tab();
  await expect.element(page.getByRole('button', { name: 'Responder' })).toHaveFocus();
});

it('se elige tocando cualquier parte del renglón, no solo el círculo', async () => {
  await render(<Pregunta />);
  await page.getByText('Una tabla hash.').click();
  await expect.element(page.getByRole('radio', { name: 'C Una tabla hash.' })).toBeChecked();
});

it('muestra el foco del teclado en todo el renglón', async () => {
  await render(<Pregunta />);
  await userEvent.tab();
  const renglon = page.getByRole('radio', { name: 'A Un árbol.' }).element().closest('label')!;
  expect(getComputedStyle(renglon).outlineStyle).toBe('solid');
});

it('dos preguntas en la misma pantalla no se desmarcan entre sí', async () => {
  await render(<><Pregunta /><Pregunta /></>);
  await page.getByRole('radio', { name: 'A Un árbol.' }).nth(0).click();
  await page.getByRole('radio', { name: 'B Una lista.' }).nth(1).click();
  await expect.element(page.getByRole('radio', { name: 'A Un árbol.' }).nth(0)).toBeChecked();
});

it('deshabilitadas no se pueden cambiar', async () => {
  const alElegir = vi.fn();
  await render(<OpcionesDeRespuesta leyenda="x" opciones={OPCIONES} elegida="arbol" onElegir={alElegir} deshabilitadas />);
  for (const radio of page.getByRole('radio').elements()) expect(radio).toBeDisabled();
  await page.getByText('Una lista.').click({ force: true });
  expect(alElegir).not.toHaveBeenCalled();
});

it('no corrige: marcar una opción no muestra ningún resultado', async () => {
  const { container } = await render(<Pregunta />);
  await page.getByText('Una lista.').click();
  expect(container.querySelectorAll('[data-estado]')).toHaveLength(0);
  expect(container.querySelectorAll('[data-parte="desvio"]')).toHaveLength(0);
});

const corregir = (correcta: string, elegida: string | null): Opcion[] =>
  OPCIONES.map((o) =>
    o.id === correcta ? { ...o, estado: 'correcta', rotulo: o.id === elegida ? 'Tu respuesta, correcta' : 'Correcta' }
    : o.id === elegida ? { ...o, estado: 'incorrecta', rotulo: 'Tu respuesta, incorrecta' }
    : o);

const combinaciones = OPCIONES.flatMap((c) => OPCIONES.map((e) => [c.id, e.id] as const));

it.each(combinaciones)('correcta %s y elegida %s: el resultado está en el renglón que corresponde, con texto, signo y desvío', async (correcta, elegida) => {
  await render(<OpcionesDeRespuesta leyenda="x" opciones={corregir(correcta, elegida)} elegida={elegida} deshabilitadas />);
  for (const { id, letra, texto } of OPCIONES) {
    const mal = id === elegida && id !== correcta;
    const rotulo = mal ? ' Tu respuesta, incorrecta' : id !== correcta ? '' : id === elegida ? ' Tu respuesta, correcta' : ' Correcta';
    // El nombre es exacto: el resultado se lee en la opción que corresponde y en ninguna otra.
    const radio = page.getByRole('radio', { name: `${letra} ${texto}${rotulo}`, exact: true }).element() as HTMLInputElement;
    const renglon = radio.closest('label')!;
    expect(radio.checked).toBe(id === elegida);
    expect(renglon.querySelectorAll('[data-parte="desvio"]')).toHaveLength(mal ? 1 : 0);
    expect(renglon.querySelectorAll('[data-parte="signo"]')).toHaveLength(mal || id === correcta ? 1 : 0);
  }
});

it('sin responder: marca la correcta y no dibuja desvío', async () => {
  const { container } = await render(<OpcionesDeRespuesta leyenda="x" opciones={corregir('tabla', null)} elegida={null} deshabilitadas />);
  expect(container.querySelectorAll('[data-estado="correcta"]')).toHaveLength(1);
  expect(container.querySelectorAll('[data-parte="desvio"]')).toHaveLength(0);
  expect(container.querySelectorAll(':checked')).toHaveLength(0);
});

it('acierto y error tienen signos distintos', async () => {
  const { container } = await render(<OpcionesDeRespuesta leyenda="x" opciones={corregir('arbol', 'lista')} elegida="lista" deshabilitadas />);
  const signos = [...container.querySelectorAll('[data-parte="signo"] path')].map((p) => p.getAttribute('d'));
  expect(new Set(signos).size).toBe(2);
});
