import type { CSSProperties } from 'react';
import { beforeEach, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { contrastesDeTexto } from './pantalla';

beforeEach(() => page.viewport(360, 400));

const ilegibles = async (raiz: Element) => (await contrastesDeTexto(raiz)).filter((t) => t.razon < 4.5).map((t) => t.texto);

const ESCONDIDOS: [string, CSSProperties][] = [
  ['fuera de la pantalla', { position: 'absolute', left: -5000 }],
  ['a medias fuera de la pantalla', { position: 'absolute', left: -12 }],
  ['recortado', { display: 'block', clipPath: 'inset(100%)' }],
  ['recortado por su caja', { display: 'block', height: 0, overflow: 'hidden' }],
  ['cortado a lo ancho', { display: 'block', width: 30, overflow: 'hidden', whiteSpace: 'nowrap' }],
  ['con display: none', { display: 'none' }],
  ['invisible', { visibility: 'hidden' }],
  ['transparente', { opacity: 0 }],
  ['con letra de tamaño cero', { fontSize: 0 }],
];

it.each(ESCONDIDOS)('un texto %s no pasa por legible', async (_, style) => {
  const { container } = await render(<><p>Se lee</p><p><span style={style}>Escondido</span></p></>);
  expect(await ilegibles(container)).toEqual(['Escondido']);
});

it('un texto tapado no pasa por legible', async () => {
  const { container } = await render(
    <p style={{ position: 'relative' }}>Escondido<span style={{ position: 'absolute', inset: 0, background: 'var(--color-fondo)' }} /></p>,
  );
  expect(await ilegibles(container)).toEqual(['Escondido']);
});

it('lo que sigue al desplazar una caja no cuenta como escondido, y lo que no se alcanza sí', async () => {
  const caja = { width: 100, overflowX: 'auto', whiteSpace: 'nowrap' } as const;
  const { container } = await render(
    <>
      <div style={caja}>Un renglón bastante más largo que la caja</div>
      <div style={caja}><span style={{ marginLeft: -5000 }}>Escondido</span></div>
    </>,
  );
  expect(await ilegibles(container)).toEqual(['Escondido']);
});

it('mide también el final de una página muy larga', async () => {
  const { container } = await render(
    <><div style={{ height: 20000 }} /><p>Se lee</p><p style={{ clipPath: 'inset(100%)' }}>Escondido</p></>,
  );
  expect(await ilegibles(container)).toEqual(['Escondido']);
});

it('las únicas excepciones: el texto para lectores de pantalla y el enlace de saltar sin foco', async () => {
  const { container } = await render(
    <><span className="solo-lector">lunes</span><a data-parte="saltar" href="#x" style={{ position: 'absolute', left: -5000 }}>Saltar</a></>,
  );
  expect(await ilegibles(container)).toEqual([]);
  container.querySelector('a')!.focus();
  expect(await ilegibles(container)).toEqual(['Saltar']);
});
