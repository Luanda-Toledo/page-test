import { page } from 'vitest/browser';

// Mide lo que se ve, no lo que dice el HTML: una pieza puede tener el signo y no mostrarlo.

type Rgb = readonly [number, number, number];
export interface Foto {
  ancho: number;
  alto: number;
  color: (x: number, y: number) => Rgb;
}
type Zona = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>;

/** Chrome no dibuja capturas de más de 16384 px de alto: las páginas más largas se sacan por tramos. */
const TRAMO = 8000;

async function captura() {
  const base64 = await page.screenshot({ base64: true, save: false });
  const imagen = await createImageBitmap(await (await fetch(`data:image/png;base64,${base64}`)).blob());
  if (imagen.width !== window.innerWidth) throw new Error(`La captura mide ${imagen.width} px y la ventana ${window.innerWidth}`);
  return imagen;
}

/**
 * Si la ventana queda más baja que la página, Chrome puede perder los colores forzados al capturar, y se mediría otra cosa.
 * `matchMedia` sigue diciendo que están: lo que cambia es `GrayText`, que es gris solo cuando se perdieron.
 */
function comprobarColoresForzados() {
  if (!matchMedia('(forced-colors: active)').matches) return;
  const muestra = document.createElement('i');
  muestra.style.cssText = 'display: none; color: GrayText;';
  document.documentElement.append(muestra);
  const componentes = getComputedStyle(muestra).color.match(/\d+/g);
  muestra.remove();
  if (new Set(componentes).size === 1) throw new Error('No se puede medir: la captura perdió los colores forzados. ¿La página es más alta que la ventana?');
}

/** Captura toda la página, aunque sea más alta que la ventana. */
export async function foto(): Promise<Foto> {
  await document.fonts.ready;
  const alto = Math.max(document.documentElement.scrollHeight, Math.ceil(document.body.getBoundingClientRect().bottom + window.scrollY), 200);
  const ventana = Math.min(alto, TRAMO);
  if (window.innerHeight < ventana) await page.viewport(window.innerWidth, ventana);
  const ancho = window.innerWidth;
  const lienzo = new OffscreenCanvas(ancho, alto).getContext('2d', { willReadFrequently: true });
  if (!lienzo) throw new Error('No se pudo leer la captura');
  if (alto <= TRAMO) lienzo.drawImage(await captura(), 0, 0);
  else {
    const tramo = document.createElement('style');
    document.head.append(tramo);
    for (let y = 0; y < alto; y += TRAMO) {
      tramo.textContent = `body { height: ${TRAMO}px; overflow: hidden; } body > * { transform: translateY(${-y}px); }`;
      lienzo.drawImage(await captura(), 0, y);
    }
    tramo.remove();
  }
  comprobarColoresForzados();
  const { data } = lienzo.getImageData(0, 0, ancho, alto);
  return {
    ancho,
    alto,
    color: (x, y) => {
      const i = (y * ancho + x) * 4;
      return [data[i] ?? 0, data[i + 1] ?? 0, data[i + 2] ?? 0];
    },
  };
}

const luz = (color: Rgb) => {
  const [r, g, b] = color.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contraste = (a: Rgb, b: Rgb) => {
  const [la, lb] = [luz(a), luz(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

function* puntos(f: Foto, z: Zona) {
  for (let y = Math.max(0, Math.ceil(z.top)); y < Math.min(f.alto, z.bottom); y++)
    for (let x = Math.max(0, Math.ceil(z.left)); x < Math.min(f.ancho, z.right); x++) yield [x, y] as const;
}

/** Cuántos píxeles cambian entre dos capturas con un contraste de 3 o más, el mínimo de WCAG para signos y foco. */
export function diferencia(a: Foto, b: Foto, zona: Zona = { left: 0, top: 0, right: a.ancho, bottom: a.alto }): number {
  let total = 0;
  for (const [x, y] of puntos(a, zona)) if (contraste(a.color(x, y), b.color(x, y)) >= 3) total++;
  return total;
}

/** Cuántos píxeles bien visibles pone una parte: da 0 si está oculta, tapada o del color del fondo. */
export async function pixelesDe(parte: Element): Promise<number> {
  const con = await foto();
  const estilo = document.createElement('style');
  estilo.textContent = '[data-escondida], [data-escondida] * { visibility: hidden !important; }';
  document.head.append(estilo);
  parte.setAttribute('data-escondida', '');
  const sin = await foto();
  parte.removeAttribute('data-escondida');
  estilo.remove();
  return diferencia(con, sin);
}

/** Si un lector de pantalla llega al elemento: ni `display: none`, ni `visibility: hidden`, ni `aria-hidden`. */
export const seLee = (e: Element) => e.checkVisibility({ visibilityProperty: true }) && !e.closest('[aria-hidden="true"]');

export interface TextoMedido {
  elemento: Element;
  texto: string;
  /** El contraste, o 0 si alguna letra no se ve. */
  razon: number;
}

const interseccion = (a: Zona, b: Zona): Zona => ({
  left: Math.max(a.left, b.left), top: Math.max(a.top, b.top), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom),
});
const vacia = (z: Zona) => z.right - z.left <= 1 || z.bottom - z.top <= 1;

/** Los únicos textos escondidos a propósito: los que son para lectores de pantalla y el enlace de saltar sin foco. */
const ESCONDIDOS_A_PROPOSITO = '.solo-lector, [data-parte="saltar"]:not(:focus)';

/** Todos los textos, se vean o no, con los rectángulos que ocupan. */
export function textosDe(raiz: Element): { elemento: Element; texto: string; zonas: Zona[]; letras: Zona[] }[] {
  const recorrido = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  const textos = [];
  while (recorrido.nextNode()) {
    const nodo = recorrido.currentNode;
    const elemento = nodo.parentElement;
    const contenido = nodo.textContent ?? '';
    if (!elemento || !contenido.trim() || elemento.closest(ESCONDIDOS_A_PROPOSITO)) continue;

    // Solo recortan las cajas que se desplazan: lo que sigue a la derecha o abajo se alcanza.
    let caja: Zona = { left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity };
    for (let e: Element | null = elemento; e && e !== document.body; e = e.parentElement)
      if (/auto|scroll/.test(getComputedStyle(e).overflowX)) caja = interseccion(caja, e.getBoundingClientRect());

    const rango = document.createRange();
    rango.selectNodeContents(nodo);
    const zonas = [...rango.getClientRects()].map((z) => interseccion(z, caja)).filter((z) => !vacia(z));
    const letras = [...contenido.matchAll(/[^\s\p{Cf}]/gu)].flatMap(({ index, 0: letra }) => {
      rango.setStart(nodo, index);
      rango.setEnd(nodo, index + letra.length);
      const zona = rango.getBoundingClientRect();
      return zona.right > caja.right || zona.bottom > caja.bottom ? [] : [zona];
    });
    textos.push({ elemento, texto: contenido.trim(), zonas, letras });
  }
  return textos;
}

/** Contraste de cada texto: su color calculado contra lo que de verdad hay detrás en la pantalla. */
export async function contrastesDeTexto(raiz: Element): Promise<TextoMedido[]> {
  const conTexto = await foto();
  const sinTexto = document.createElement('style');
  sinTexto.textContent = '* { -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; }';
  document.head.append(sinTexto);
  const fondo = await foto();
  sinTexto.remove();
  const pincel = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
  if (!pincel) throw new Error('No se pudo leer el color');
  // Una letra se ve si al sacarla cambia algo en su lugar: no pasa si está afuera, recortada o tapada.
  const seVe = (letra: Zona) => {
    for (const [x, y] of puntos(fondo, letra)) if (contraste(conTexto.color(x, y), fondo.color(x, y)) >= 1.5) return true;
    return false;
  };

  return textosDe(raiz).map(({ elemento, texto, zonas, letras }) => {
    if (!letras.length || !letras.every(seVe)) return { elemento, texto, razon: 0 };
    const veces = new Map<string, { color: Rgb; n: number }>();
    let total = 0;
    for (const zona of zonas) for (const [x, y] of puntos(fondo, zona)) {
      const color = fondo.color(x, y);
      const cuenta = veces.get(color.join()) ?? { color, n: 0 };
      cuenta.n++;
      total++;
      veces.set(color.join(), cuenta);
    }
    let opacidad = 1;
    for (let e: Element | null = elemento; e; e = e.parentElement) opacidad *= Number(getComputedStyle(e).opacity);
    // El peor fondo que ocupe al menos un 5 % de lo que hay detrás del texto.
    const razones = [...veces.values()].filter(({ n }) => n >= total * 0.05).map(({ color }) => {
      pincel.globalAlpha = 1;
      pincel.fillStyle = `rgb(${color.join()})`;
      pincel.fillRect(0, 0, 1, 1);
      pincel.globalAlpha = opacidad;
      pincel.fillStyle = getComputedStyle(elemento).color;
      pincel.fillRect(0, 0, 1, 1);
      const [r = 0, g = 0, b = 0] = pincel.getImageData(0, 0, 1, 1).data;
      return contraste([r, g, b], color);
    });
    return { elemento, texto, razon: Math.min(...razones) };
  });
}
