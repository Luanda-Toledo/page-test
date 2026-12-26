import { spawnSync } from 'node:child_process';
import { cpSync, globSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { contraste, medir, type Valores } from './contraste.ts';
import { generarCss, mismoTexto, problemasDeEstilo, problemasEnLinea, variablesDe } from './css.ts';

const RAIZ = join(import.meta.dirname, '..');
const leer = (ruta: string) => readFileSync(join(RAIZ, ruta), 'utf8');
const valores = JSON.parse(leer('valores/valores.json')) as Valores;

const chicos: Valores = {
  espacio: { 1: '4px' },
  duracion: { corta: '120ms' },
  color: { claro: { texto: '#000000', fondo: '#FFFFFF' }, oscuro: { texto: '#FFFFFF', fondo: '#000000' }, forzado: { texto: 'CanvasText', fondo: 'Canvas' } },
  pares: [{ frente: 'texto', fondo: 'fondo', minimo: 4.5, uso: 'Texto' }],
};

describe('contraste', () => {
  it('coincide con los valores conocidos de WCAG', () => {
    expect(contraste('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contraste('#777777', '#FFFFFF')).toBeCloseTo(4.478, 3);
    expect(contraste('#FFFFFF', '#777777')).toBe(contraste('#777777', '#FFFFFF'));
  });

  it('mide cada par en los dos modos y marca el que no llega', () => {
    const malos: Valores = { ...chicos, color: { ...chicos.color, oscuro: { texto: '#333333', fondo: '#000000' } } };
    expect(medir(malos).map(({ modo, llega }) => [modo, llega])).toEqual([['claro', true], ['oscuro', false]]);
  });

  it('avisa si un par nombra un color que no existe', () => {
    const roto: Valores = { ...chicos, pares: [{ frente: 'tinta', fondo: 'fondo', minimo: 3, uso: 'x' }] };
    expect(() => medir(roto)).toThrow('tinta');
  });

  it('rechaza un color que no es #RRGGBB', () => {
    expect(() => contraste('red', '#FFFFFF')).toThrow('red');
  });

  it('todos los pares declarados llegan al mínimo', () => {
    const mediciones = medir(valores);
    expect(mediciones).toHaveLength(valores.pares.length * 2);
    expect(mediciones.filter((m) => !m.llega)).toEqual([]);
  });
});

describe('CSS generado', () => {
  const css = generarCss(chicos);

  it('pone el claro por defecto, el oscuro del sistema y los dos elegidos a mano', () => {
    const [porDefecto, sistema, elegido] = css.split(/@media \(prefers-color-scheme: dark\)|:root\[data-tema='oscuro'\]/);
    expect(porDefecto).toContain('--color-fondo: #FFFFFF');
    expect(porDefecto).toContain('color-scheme: only light');
    expect(sistema).toContain(":root:not([data-tema='claro'])");
    expect(sistema).toContain('--color-fondo: #000000');
    expect(elegido).toContain('--color-fondo: #000000');
  });

  it('lleva las duraciones a cero para quien pide menos animaciones', () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{\s*:root \{\s*--duracion-corta: 0ms/);
  });

  it('con colores forzados usa los del sistema, por encima del tema elegido', () => {
    const forzado = css.split('@media (forced-colors: active)')[1];
    expect(forzado).toContain(':root:root:root {');
    expect(forzado).toContain('--color-texto: CanvasText');
  });

  it('falla si un modo no tiene los mismos colores que el otro', () => {
    const cojo: Valores = { ...chicos, color: { claro: { a: '#000000' }, oscuro: { a: '#000000' }, forzado: {} } };
    expect(() => generarCss(cojo)).toThrow('a');
  });

  it('compara sin importar el fin de línea, que en Windows cambia al clonar', () => {
    expect(mismoTexto('a\r\nb\r\n', 'a\nb\n')).toBe(true);
    expect(mismoTexto('a\nb', 'a\nc')).toBe(false);
  });
});

describe('reglas de los estilos', () => {
  const definidas = new Set(['--color-texto', '--peso-texto', '--tamano-base', '--interlinea-texto', '--letra-texto', '--borde-fino', '--duracion-corta', '--espacio-4']);

  it.each([
    ['color en hexadecimal', 'a { color: #fff; }'],
    ['color con función', 'a { color: rgb(0 0 0); }'],
    ['color por nombre', 'a { color: navy; }'],
    ['otro color por nombre', 'a { background: teal; }'],
    ['color por nombre en un borde', 'a { border: var(--borde-fino) solid tomato; }'],
    ['tamaño de letra', 'a { font-size: 18px; }'],
    ['peso', 'a { font-weight: 800; }'],
    ['interlínea', 'a { line-height: 1.2; }'],
    ['letra', 'a { font-family: Arial, sans-serif; }'],
    ['atajo font', 'a { font: 800 18px/1.2 Arial; }'],
    ['atajo font con un solo valor escrito', 'a { font: var(--peso-texto) var(--tamano-base) / 1.4 var(--letra-texto); }'],
    ['espacio', 'a { padding: 0 16px; }'],
    ['espacio en otra unidad', 'a { margin-top: 2vh; }'],
    ['espacio con una variable propia', 'a { --x: 16px; padding: var(--x); }'],
    ['espacio con una variable propia de otra', 'a { --y: 16px; --x: calc(var(--y) * 2); gap: var(--x); }'],
    ['borde', 'a { border-left: 4px solid var(--color-texto); }'],
    ['radio', 'a { border-radius: 8px; }'],
    ['radio en porcentaje', 'a { border-top-left-radius: 50%; }'],
    ['duración', 'a { transition: color 120ms; }'],
    ['demora', 'a { transition-delay: .2s; }'],
    ['animación', 'a { animation: girar 1s; }'],
    ['animación sin fin', 'a { animation: girar var(--duracion-corta) infinite; }'],
    ['valor que no existe', 'a { color: var(--color-tinta); }'],
  ])('señala: %s', (_, css) => {
    expect(problemasDeEstilo(css, definidas)).toHaveLength(1);
  });

  it.each([
    ['valores con nombre', 'a { font: var(--peso-texto) var(--tamano-base) / var(--interlinea-texto) var(--letra-texto); color: var(--color-texto); border: var(--borde-fino) solid currentColor; }'],
    ['geometría del dibujo', 'a { --x: 34px; width: var(--x); left: calc(var(--x) / 2); margin: 0 auto; }'],
    ['valores nulos o heredados', 'a { font: inherit; border: 0; outline: none; background: none; color: inherit; border-color: transparent; }'],
    ['varias condiciones anidadas', '@media (max-width: 700px) { a { width: 10px; } }'],
  ])('acepta: %s', (_, css) => {
    expect(problemasDeEstilo(css, definidas)).toEqual([]);
  });

  it('mira también los estilos en línea y los atributos de color de las piezas y los ejemplos', () => {
    expect(problemasEnLinea("<p style={{ padding: '16px' }} />", definidas)).toHaveLength(1);
    expect(problemasEnLinea('<p style={{ paddingTop: 16 }} />', definidas)).toHaveLength(1);
    expect(problemasEnLinea("<p style={{ font: 'var(--peso-texto) var(--tamano-base) / 1.1 var(--letra-texto)' }} />", definidas)).toHaveLength(1);
    expect(problemasEnLinea('<path stroke="navy" />', definidas)).toHaveLength(1);
    expect(problemasEnLinea("<p style={{ width: `${n}%`, padding: 'var(--espacio-4)', color: `var(--color-${c})` }}><path fill=\"none\" /></p>", definidas)).toEqual([]);
  });

  const delPaquete = new Set(['valores.css', 'base.css'].flatMap((h) => variablesDe(leer(`src/estilos/${h}`))));
  const revisar = (archivos: string[], control: typeof problemasDeEstilo) =>
    archivos.flatMap((a) => control(leer(a), delPaquete).map((p) => `${a}: ${p}`));

  it('las hojas de estilo del paquete las cumplen', () => {
    const hojas = globSync('src/**/*.css', { cwd: RAIZ }).filter((h) => !h.endsWith('valores.css'));
    expect(hojas.length).toBeGreaterThan(8);
    expect(revisar(hojas, problemasDeEstilo)).toEqual([]);
  });

  it('las piezas y los ejemplos en React las cumplen', () => {
    const archivos = globSync('src/**/*.tsx', { cwd: RAIZ }).filter((a) => !a.includes('.test.'));
    expect(archivos.length).toBeGreaterThan(20);
    expect(revisar(archivos, problemasEnLinea)).toEqual([]);
  });

  it('el favicon, que no puede leer variables, usa colores de la paleta clara', () => {
    const usados = leer('logo/favicon-16.svg').match(/#[0-9a-f]{6}/gi) ?? [];
    expect(usados.length).toBeGreaterThan(0);
    expect(usados.filter((c) => !Object.values(valores.color.claro).includes(c))).toEqual([]);
  });
});

describe('comando', () => {
  let copia = '';
  const preparar = (cambiar: (v: Valores) => void = () => undefined) => {
    copia = mkdtempSync(join(tmpdir(), 'diseno-'));
    cpSync(join(RAIZ, 'valores'), join(copia, 'valores'), { recursive: true });
    cpSync(join(RAIZ, 'src/estilos'), join(copia, 'src/estilos'), { recursive: true });
    writeFileSync(join(copia, 'package.json'), '{"type":"module"}');
    const copiados = structuredClone(valores);
    cambiar(copiados);
    writeFileSync(join(copia, 'valores/valores.json'), JSON.stringify(copiados));
  };
  const correr = (...args: string[]) =>
    spawnSync(process.execPath, [join(copia, 'valores/generar.ts'), ...args], { encoding: 'utf8' });
  afterEach(() => { rmSync(copia, { recursive: true, force: true }); });

  it('pasa cuando el CSS está al día', () => {
    preparar();
    const r = correr('--comprobar');
    expect(r.stdout + r.stderr).toContain('0 por debajo del mínimo');
    expect(r.status).toBe(0);
  });

  it('falla si el CSS quedó viejo y se arregla al generar', () => {
    preparar((v) => { v.color.claro.linea = '#CBD5E6'; });
    expect(correr('--comprobar').status).toBe(1);
    expect(correr().status).toBe(0);
    expect(correr('--comprobar').status).toBe(0);
  });

  it('falla si un par no llega, y dice cuál', () => {
    preparar((v) => { v.color.claro.texto2 = '#AAAAAA'; });
    const r = correr();
    expect(r.status).toBe(1);
    expect(r.stdout + r.stderr).toContain('Texto secundario');
  });
});
