import type { ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { cdp } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { corregidas, es } from '../catalogo/textos';
import { contraste, diferencia, foto, pixelesDe } from '../pruebas/pantalla';
import { Avatar } from './Avatar';
import type { AvatarProps } from './Avatar';
import { AVATARES, type IdDeAvatar } from './avatares';
import { BandaDeProgreso } from './BandaDeProgreso';
import { BloqueDeCodigo } from './BloqueDeCodigo';
import { Boton } from './Boton';
import { Cabecera } from './Cabecera';
import { Campo } from './Campo';
import { EnlaceDeSaltar } from './EnlaceDeSaltar';
import { LineaDeTema } from './LineaDeTema';
import { Logo } from './Logo';
import { Logro } from './Logro';
import { OpcionesDeRespuesta } from './OpcionesDeRespuesta';
import { ParadasDelCuestionario } from './ParadasDelCuestionario';
import { RachaSemanal } from './RachaSemanal';
import { SelectorDeAvatar } from './SelectorDeAvatar';

// Corre tres veces: normal, y con los colores forzados de Windows en claro y en oscuro.
const FORZADOS = matchMedia('(forced-colors: active)').matches;
const TEMAS = FORZADOS ? (['sistema'] as const) : (['claro', 'oscuro'] as const);

const opciones = (elegida: string | null, corregida = false) => (
  <OpcionesDeRespuesta leyenda="x" opciones={corregida ? corregidas(es, 'a', elegida) : es.opciones} elegida={elegida} deshabilitadas={corregida} />
);
const enviando = <OpcionesDeRespuesta leyenda="x" opciones={es.opciones} elegida="b" deshabilitadas />;
const paradas = (actual: number) => (
  <ParadasDelCuestionario tema="CSS" posicion="x" descripcion="x" paradas={['correcta', 'incorrecta', 'pendiente', 'pendiente']} actual={actual} />
);
const linea = (estado: 'sin-empezar' | 'en-curso' | 'completo') => (
  <Campo><LineaDeTema href="/" tema="css" nombre="CSS" cantidad="10" avance="x" estado={estado} /></Campo>
);
const racha = (
  <RachaSemanal titulo="x" texto="x" dias={[
    { rotulo: 'L', descripcion: 'lunes: practicaste', practicado: true },
    { rotulo: 'M', descripcion: 'martes: sin práctica', practicado: false },
    { rotulo: 'Hoy', descripcion: 'miércoles, hoy: practicaste', practicado: true, hoy: true },
  ]} />
);
const banda = <BandaDeProgreso titulo="x" hechas={3} total={10} texto="x" />;
const selector = (elegido: IdDeAvatar | null, deshabilitado = false) => (
  <SelectorDeAvatar leyenda="x" nombres={es.avatares} elegido={elegido} deshabilitado={deshabilitado} />
);
const logro = <Logro tema="css" titulo="x" texto="x" marcas={['correcta', 'incorrecta']} />;

/** Qué parte, en qué pieza, y cuántos píxeles tiene que poner como mínimo. */
const PARTES: [string, ReactElement, string, number][] = [
  ['tilde de la opción correcta', opciones('b', true), '[data-estado="correcta"] [data-parte="signo"]', 25],
  ['cruz de la opción incorrecta', opciones('b', true), '[data-estado="incorrecta"] [data-parte="signo"]', 25],
  ['desvío', opciones('b', true), '[data-parte="desvio"]', 100],
  ['parada de una opción sin elegir', opciones(null), 'input', 100],
  ['parada elegida mientras se envía', enviando, 'input:checked', 100],
  ['parada sin elegir mientras se envía', enviando, 'input:not(:checked)', 100],
  ['tilde de la parada', paradas(3), '[data-estado="correcta"] [data-parte="signo"]', 25],
  ['cruz de la parada', paradas(3), '[data-estado="incorrecta"] [data-parte="signo"]', 25],
  ['parada pendiente', paradas(3), '[data-estado="pendiente"] > span', 20],
  ['línea sin empezar', linea('sin-empezar'), '[data-parte="parada"]', 100],
  ['punto de la línea en curso', linea('en-curso'), '[data-parte="signo"]', 25],
  ['tilde de la línea completa', linea('completo'), '[data-parte="signo"]', 25],
  ['signo del tema', linea('completo'), '[data-parte="parada"] + svg', 50],
  ['día practicado', racha, '[data-parte="tilde"]', 25],
  ['día sin práctica', racha, 'li:nth-child(2) svg', 50],
  ['tilde de hoy', racha, 'li:nth-child(3) [data-parte="tilde"]', 25],
  ['tramo hecho', banda, '[data-parte="hecho"]', 200],
  ['riel pendiente', banda, '[data-parte="riel"]', 500],
  ['acierto del logro', logro, '[data-marca="correcta"]', 70],
  ['error del logro', logro, '[data-marca="incorrecta"]', 40],
  ['signo del distintivo', logro, '[data-parte="distintivo"] + g', 50],
  ['flecha del botón', <Boton key="b" flecha="derecha">x</Boton>, 'button svg', 50],
  ['logo', <Logo key="l" />, '[data-parte="letras"]', 500],
  ['logo en el campo', <Campo key="c"><Logo /></Campo>, '[data-parte="letras"]', 500],
  ...AVATARES.flatMap((id): typeof PARTES => [
    [`avatar ${id}`, <Avatar key={id} id={id} tamano={24} />, '[data-parte="figura"]', 60],
    [`placa del avatar ${id}`, <Avatar key={id} id={id} tamano={24} />, '[data-parte="placa"]', 60],
  ]),
  ['tilde del avatar elegido', selector('rana'), '[data-parte="signo"]', 25],
  ['tilde del avatar elegido, deshabilitado', selector('rana', true), '[data-parte="signo"]', 25],
  ['la i del símbolo', <Logo key="s" variante="simbolo" />, '[data-parte="i"]', 50],
];

/** Todo lo que recibe el foco. */
const INTERACTIVAS: [string, ReactElement][] = [
  ['botón', <Boton key="1">Responder</Boton>],
  ['botón en el campo', <Campo key="2"><div style={{ padding: 'var(--espacio-5)' }}><Boton href="/">Seguir</Boton></div></Campo>],
  ['enlace de saltar', <EnlaceDeSaltar key="3" href="#x">Saltar</EnlaceDeSaltar>],
  ['cabecera', <Cabecera key="4" {...es.cabecera} />],
  ['línea de tema', linea('en-curso')],
  ['opciones', opciones(null)],
  ['selector de avatar', selector(null)],
  ['selector con un avatar elegido', selector('rana')],
  ['bloque de código', <BloqueDeCodigo key="5" codigo="x" etiqueta="x" />],
];

/** Todos los tamaños de `Avatar`: si se suma uno y falta acá, no compila. */
const TAMANOS = { 24: true, 32: true, 48: true, 64: true, 128: true } satisfies Record<NonNullable<AvatarProps['tamano']>, true>;

// Algunas piezas cambian por debajo de 700 px: se mide de los dos lados.
describe.each(TEMAS.flatMap((tema) => [800, 360].map((ancho) => [tema, ancho] as const)))('en %s, a %i px', (tema, ancho) => {
  beforeEach(async () => {
    await page.viewport(ancho, 500);
    if (tema !== 'sistema') document.documentElement.dataset.tema = tema;
  });
  afterEach(() => { delete document.documentElement.dataset.tema; });

  it.each(PARTES)('se ve: %s', async (_, pieza, selector, minimo) => {
    const { container } = await render(pieza);
    const parte = container.querySelector(selector);
    expect(parte).not.toBeNull();
    expect(await pixelesDe(parte!)).toBeGreaterThanOrEqual(minimo);
  });

  it.each(Object.keys(TAMANOS).map(Number) as (keyof typeof TAMANOS)[])('el borde del avatar mide 1 px o más a %i px', async (tamano) => {
    const { container } = await render(<Avatar id="rana" tamano={tamano} />);
    const { left, top } = container.querySelector('svg')!.getBoundingClientRect();
    const placa = container.querySelector<SVGGeometryElement>('[data-parte="placa"]')!;
    // La medida exacta: a 0,99 px de cada orilla, en las unidades del dibujo, todavía hay borde.
    const medio = tamano / 2, adentro = 0.99, fondo = tamano - adentro;
    const hayBorde = ([x, y]: readonly [number, number]) => placa.isPointInStroke(new DOMPoint((x * 64) / tamano, (y * 64) / tamano));
    expect(([[adentro, medio], [fondo, medio], [medio, adentro], [medio, fondo]] as const).map(hayBorde)).toEqual([true, true, true, true]);
    // Lo que se ve: un borde más fino se mezcla con lo que tiene al lado, y el píxel de la orilla ya no es de su color.
    const pantalla = await foto();
    const borde = getComputedStyle(placa).stroke;
    const fin = tamano - 1;
    const orillas = [[0, medio], [fin, medio], [medio, 0], [medio, fin]] as const;
    expect(orillas.map(([x, y]) => `rgb(${pantalla.color(left + x, top + y).join(', ')})`)).toEqual(orillas.map(() => borde));
  });

  it.each([['sin desplazar', 0], ['desplazada', 53]])('la captura no cambia los colores de una página cuyo alto tiene decimales: %s', async (_, desplazada) => {
    await render(<div style={{ height: 553.4, background: 'GrayText', forcedColorAdjust: 'none' }} />);
    // Lo que hace falta para que la prueba mida algo: una página más alta que la ventana y que lo que dice `scrollHeight`.
    const { scrollHeight } = document.documentElement;
    expect(document.body.getBoundingClientRect().bottom).toBeGreaterThan(scrollHeight);
    expect(scrollHeight).toBeGreaterThan(window.innerHeight);
    window.scrollTo(0, desplazada);
    expect(window.scrollY).toBe(desplazada);
    // `GrayText` es gris, salvo con los colores forzados que simula Chrome. Se mira en dos capturas porque la primera puede romper la siguiente.
    const forzada = async () => new Set((await foto()).color(10, 10)).size > 1;
    expect([await forzada(), await forzada()]).toEqual([FORZADOS, FORZADOS]);
  });

  it('si la captura pierde los colores forzados, falla y lo dice', async () => {
    // Con un margen negativo la página empieza por encima de 0 y es más alta que la ventana que calcula `foto`.
    await render(<div style={{ height: 700.4, marginTop: -60.2 }} />);
    const antes = document.documentElement.outerHTML;
    try {
      if (FORZADOS) await expect(foto()).rejects.toThrow('la captura perdió los colores forzados');
      else await expect(foto()).resolves.toMatchObject({ ancho });
      expect(document.documentElement.outerHTML).toBe(antes);
    } finally {
      // Chrome no los recupera solo: sin esto, fallarían también las pruebas que siguen.
      const oscuro = matchMedia('(prefers-color-scheme: dark)').matches;
      if (FORZADOS) await cdp().send('Emulation.setEmulatedMedia', { features: [
        { name: 'forced-colors', value: 'active' },
        { name: 'prefers-color-scheme', value: oscuro ? 'dark' : 'light' },
        { name: 'prefers-reduced-motion', value: 'reduce' },
      ] });
    }
  });

  it('la opción elegida no se ve como las demás', async () => {
    const { container, rerender } = await render(opciones(null));
    const centro = container.querySelectorAll('input')[1]!.getBoundingClientRect();
    const libre = await foto();
    await rerender(opciones('b'));
    const elegida = await foto();
    expect(diferencia(libre, elegida)).toBeGreaterThanOrEqual(100);
    // Además del tamaño, cambia el centro: se distingue sin tener otra al lado para comparar.
    const x = (centro.left + centro.right) / 2, y = (centro.top + centro.bottom) / 2;
    expect(diferencia(libre, elegida, { left: x - 4, right: x + 4, top: y - 4, bottom: y + 4 })).toBeGreaterThanOrEqual(30);
  });

  it.each([false, true])('el avatar elegido no se ve como los demás (deshabilitado: %s)', async (deshabilitado) => {
    const { container, rerender } = await render(selector(null, deshabilitado));
    const ficha = container.querySelector('[data-avatar="rana"]')!.closest('label')!.getBoundingClientRect();
    const libre = await foto();
    await rerender(selector('rana', deshabilitado));
    // La diferencia es de claridad, no solo de color.
    expect(diferencia(libre, await foto(), ficha)).toBeGreaterThanOrEqual(400);
  });

  it.each([['sin elegir', 'oruga'], ['elegida', 'rana']])('el selector deshabilitado no se ve como el habilitado: ficha %s', async (_, id) => {
    const { container, rerender } = await render(selector('rana'));
    const ficha = container.querySelector(`[data-avatar="${id}"]`)!.closest('label')!.getBoundingClientRect();
    const habilitado = await foto();
    await rerender(selector('rana', true));
    // Cuenta diferencias de claridad: el cambio de color solo no alcanza.
    expect(diferencia(habilitado, await foto(), ficha)).toBeGreaterThanOrEqual(150);
  });

  it('dos avatares no se confunden a 24 px, tampoco en gris', async () => {
    const { container } = await render(<>{AVATARES.map((id) => <Avatar key={id} id={id} tamano={24} />)}</>);
    const pantalla = await foto();
    const lugares = [...container.querySelectorAll('svg')].map((s) => s.getBoundingClientRect());
    // El contraste compara claridad: dos colores distintos con la misma claridad cuentan como iguales.
    const distintos = (a: DOMRect, b: DOMRect) => {
      let total = 0;
      for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++)
        if (contraste(pantalla.color(Math.round(a.left) + x, Math.round(a.top) + y), pantalla.color(Math.round(b.left) + x, Math.round(b.top) + y)) >= 3) total++;
      return total;
    };
    const pares = lugares.flatMap((a, i) => lugares.slice(i + 1).map((b, j) => ({ par: `${AVATARES[i] ?? ''} y ${AVATARES[i + 1 + j] ?? ''}`, n: distintos(a, b) })));
    expect(pares).toHaveLength((AVATARES.length * (AVATARES.length - 1)) / 2);
    expect(pares.filter(({ n }) => n < 80)).toEqual([]);
  });

  it('se ve la línea que une las opciones', async () => {
    const { container } = await render(opciones(null));
    const { left, right, bottom } = container.querySelector('label')!.getBoundingClientRect();
    const pantalla = await foto();
    // Entre dos renglones, sobre la línea y en un lugar vacío a la derecha.
    const y = Math.round(bottom);
    expect(contraste(pantalla.color(Math.round(left) + 22, y), pantalla.color(Math.round(right) - 4, y))).toBeGreaterThanOrEqual(3);
  });

  it('la parada actual no se ve como las demás', async () => {
    const { rerender } = await render(paradas(2));
    const antes = await foto();
    await rerender(paradas(3));
    expect(diferencia(antes, await foto())).toBeGreaterThanOrEqual(100);
  });

  it('en el logro, acierto y error no se ven iguales', async () => {
    const { rerender } = await render(<Logro tema="css" titulo="x" texto="x" marcas={['correcta']} />);
    const acierto = await foto();
    await rerender(<Logro tema="css" titulo="x" texto="x" marcas={['incorrecta']} />);
    expect(diferencia(acierto, await foto())).toBeGreaterThanOrEqual(50);
  });

  it.each(INTERACTIVAS)('se ve el foco: %s', async (_, pieza) => {
    // Un borde alrededor, para que entre el contorno, y algo antes desde donde llegar con Tab.
    const { container } = await render(<><button type="button">antes</button><div data-zona style={{ padding: 'var(--espacio-5)' }}>{pieza}</div></>);
    const zona = container.querySelector('[data-zona]')!;
    const cantidad = zona.querySelector('input') ? 1 : zona.querySelectorAll('a, button, [tabindex]').length;
    await userEvent.click(page.getByRole('button', { name: 'antes' }));
    for (let i = 0; i < cantidad; i++) {
      await userEvent.tab();
      const conFoco = document.activeElement as HTMLElement;
      expect(zona.contains(conFoco)).toBe(true);
      const enfocado = await foto();
      conFoco.blur();
      const sinFoco = await foto();
      expect(diferencia(enfocado, sinFoco, zona.getBoundingClientRect()), conFoco.outerHTML.slice(0, 80)).toBeGreaterThanOrEqual(200);
      conFoco.focus();
    }
  });
});
