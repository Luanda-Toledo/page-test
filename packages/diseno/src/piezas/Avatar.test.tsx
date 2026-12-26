import type { ComponentType } from 'react';
import { expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { es } from '../catalogo/textos';
import { Avatar } from './Avatar';
import { AVATARES, type IdDeAvatar } from './avatares';
import { SelectorDeAvatar } from './SelectorDeAvatar';

it('hay doce avatares y cada uno tiene su propio dibujo', async () => {
  const { container } = await render(<>{AVATARES.map((id) => <Avatar key={id} id={id} />)}</>);
  const figuras = [...container.querySelectorAll('[data-parte="figura"]')].map((f) => f.innerHTML);
  expect(figuras).toHaveLength(12);
  expect(new Set(figuras).size).toBe(12);
});

it('es decorativo si el nombre está al lado', async () => {
  const { container } = await render(<Avatar id="rana" />);
  expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  expect(page.getByRole('img').elements()).toHaveLength(0);
});

it('si va solo, es una imagen con nombre', async () => {
  await render(<Avatar id="rana" nombre="Rana" />);
  await expect.element(page.getByRole('img', { name: 'Rana', exact: true })).toBeVisible();
});

it.each([24, 32, 48, 64, 128] as const)('mide %i px', async (tamano) => {
  const { container } = await render(<Avatar id="rana" tamano={tamano} />);
  const { width, height } = container.querySelector('svg')!.getBoundingClientRect();
  expect([width, height]).toEqual([tamano, tamano]);
});

it.each(['dragon', '', 'constructor', '__proto__', 'https://ejemplo.com/foto.png', '<img src=x>', null, undefined])(
  'un id desconocido (%s) muestra el avatar por defecto',
  async (id) => {
    const { container } = await render(<Avatar id={id as IdDeAvatar} nombre="Noa" />);
    await expect.element(page.getByRole('img', { name: 'Noa' })).toBeVisible();
    const recibido = container.innerHTML;
    const { container: otro } = await render(<Avatar id="murcielago" nombre="Noa" />);
    expect(recibido).toBe(otro.innerHTML);
  },
);

it('un id que no es un texto tampoco rompe la pantalla', async () => {
  for (const id of [{ toString: 1 }, { toString: () => 'rana' }, ['rana'], 7, true, Symbol('rana')]) {
    const { container, unmount } = await render(<Avatar id={id as unknown as IdDeAvatar} />);
    expect(container.querySelector('svg')).toHaveAttribute('data-avatar', 'murcielago');
    await unmount();
  }
});

// Nadie sube una foto: los avatares se eligen de la colección y se dibujan con el código del paquete.
const AJENO = 'input[type="file"], img, image, picture, video, object, embed, iframe, use, foreignObject, [href], [src], [srcset]';
const FOTO = 'https://ejemplo.com/foto.png';
const intrusas = {
  src: FOTO, href: FOTO, url: FOTO, imagen: FOTO, foto: FOTO, archivo: FOTO, srcSet: FOTO,
  style: { backgroundImage: `url(${FOTO})` }, className: 'intrusa', dangerouslySetInnerHTML: { __html: `<img src="${FOTO}">` },
  children: <img src={FOTO} alt="" />,
};

it.each<[string, ComponentType<Record<string, unknown>>]>([
  ['Avatar', (extra) => <Avatar id="rana" {...extra} />],
  ['SelectorDeAvatar', (extra) => <SelectorDeAvatar leyenda="x" nombres={es.avatares} elegido="rana" {...extra} />],
])('%s no carga nada de afuera ni deja subir un archivo, aunque reciba propiedades de más', async (_, Pieza) => {
  const { container } = await render(<Pieza />);
  const { container: conIntrusas } = await render(<Pieza {...intrusas} />);
  for (const c of [container, conIntrusas]) {
    expect(c.querySelector('svg')).not.toBeNull();
    expect([...c.querySelectorAll(AJENO)].map((e) => e.outerHTML)).toEqual([]);
    expect([...c.querySelectorAll('input')].every((i) => i.type === 'radio')).toBe(true);
    expect([...c.querySelectorAll('*')].map((e) => getComputedStyle(e).backgroundImage).filter((f) => f.includes('url('))).toEqual([]);
  }
  expect(conIntrusas.innerHTML).not.toContain('ejemplo.com');
  expect(conIntrusas.innerHTML).not.toContain('intrusa');
});
