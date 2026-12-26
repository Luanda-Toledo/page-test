import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { en, es } from '../catalogo/textos';
import { AVATARES, type IdDeAvatar } from './avatares';
import { SelectorDeAvatar } from './SelectorDeAvatar';

function Perfil({ alElegir, inicial = null }: { alElegir?: (id: IdDeAvatar) => void; inicial?: IdDeAvatar | null }) {
  const [elegido, setElegido] = useState(inicial);
  return (
    <>
      <SelectorDeAvatar leyenda="Elegí tu avatar" nombres={es.avatares} elegido={elegido} onElegir={(id) => { setElegido(id); alElegir?.(id); }} />
      <button type="button">Guardar</button>
    </>
  );
}

const marcados = () => page.getByRole('radio').elements().filter((r) => (r as HTMLInputElement).checked).map((r) => (r as HTMLInputElement).value);

/** La ficha, que es la etiqueta del radio. */
const ficha = (id: IdDeAvatar) => page.elementLocator(document.querySelector(`[data-avatar="${id}"]`)!.closest('label')!);

it('es un grupo con nombre, con un radio por avatar y ninguno marcado', async () => {
  await render(<Perfil />);
  const radios = page.getByRole('group', { name: 'Elegí tu avatar' }).getByRole('radio');
  expect(radios.elements().map((r) => (r as HTMLInputElement).value)).toEqual(AVATARES);
  expect(marcados()).toEqual([]);
  await expect.element(page.getByRole('radio', { name: 'Murciélago', exact: true })).toBeInTheDocument();
});

it('se usa con teclado: Tab entra una vez, la barra elige, las flechas cambian y Tab sale', async () => {
  const alElegir = vi.fn();
  await render(<Perfil alElegir={alElegir} />);
  await userEvent.tab();
  await userEvent.keyboard(' ');
  await userEvent.keyboard('{ArrowRight}');
  await userEvent.keyboard('{ArrowDown}');
  expect(alElegir.mock.calls).toEqual([['murcielago'], ['medusa'], ['rana']]);
  expect(marcados()).toEqual(['rana']);
  await userEvent.tab();
  await expect.element(page.getByRole('button', { name: 'Guardar' })).toHaveFocus();
});

it('se elige tocando cualquier parte de la ficha', async () => {
  await render(<Perfil />);
  await ficha('oruga').click({ position: { x: 3, y: 3 } });
  expect(marcados()).toEqual(['oruga']);
  await ficha('caracol').click();
  expect(marcados()).toEqual(['caracol']);
});

it('deshabilitado no deja elegir y conserva el elegido', async () => {
  const alElegir = vi.fn();
  await render(<SelectorDeAvatar leyenda="x" nombres={es.avatares} elegido="rana" onElegir={alElegir} deshabilitado />);
  for (const radio of page.getByRole('radio').elements()) expect(radio).toBeDisabled();
  await ficha('oruga').click({ force: true });
  expect(alElegir).not.toHaveBeenCalled();
  expect(marcados()).toEqual(['rana']);
});

it('si el elegido no está en la colección, no marca ninguno y se puede elegir otro', async () => {
  await render(<Perfil inicial={'dragon' as IdDeAvatar} />);
  expect(marcados()).toEqual([]);
  await ficha('rana').click();
  expect(marcados()).toEqual(['rana']);
});

it('dos selectores en la misma pantalla no se mezclan', async () => {
  await render(<><Perfil inicial="rana" /><Perfil inicial="oruga" /></>);
  expect(marcados()).toEqual(['rana', 'oruga']);
});

it('los nombres salen de las propiedades', async () => {
  await render(<SelectorDeAvatar leyenda="Choose your avatar" nombres={en.avatares} elegido={null} />);
  await expect.element(page.getByRole('radio', { name: 'Anglerfish', exact: true })).toBeInTheDocument();
});

it.each([360, 768, 1280])('a %i px ningún nombre se corta en medio de una palabra, tampoco el elegido', async (ancho) => {
  await page.viewport(ancho, 800);
  const cortadas: string[] = [];
  for (const { avatares } of [es, en]) for (const elegido of AVATARES) {
    const { container, unmount } = await render(<div style={{ padding: 'var(--espacio-4)' }}><SelectorDeAvatar leyenda="x" nombres={avatares} elegido={elegido} /></div>);
    await document.fonts.ready;
    const texto = container.querySelector(`[data-avatar="${elegido}"] + span`)!.firstChild!;
    for (const { 0: palabra, index } of avatares[elegido].matchAll(/\S+/g)) {
      const rango = document.createRange();
      rango.setStart(texto, index);
      rango.setEnd(texto, index + palabra.length);
      if (rango.getClientRects().length > 1) cortadas.push(palabra);
    }
    await unmount();
  }
  expect(cortadas).toEqual([]);
});

it.each([[360, 3], [768, 6], [1280, 6]])('a %i px reparte las fichas en %i columnas', async (ancho, columnas) => {
  await page.viewport(ancho, 800);
  const { container } = await render(<div style={{ padding: 'var(--espacio-4)' }}><SelectorDeAvatar leyenda="x" nombres={es.avatares} elegido={null} /></div>);
  expect(new Set([...container.querySelectorAll('label')].map((f) => Math.round(f.getBoundingClientRect().left))).size).toBe(columnas);
});
