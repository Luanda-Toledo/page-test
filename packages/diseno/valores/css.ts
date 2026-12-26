import type { Valores } from './contraste.ts';

const bloque = (variables: string[], sangria: string) => variables.map((v) => `${sangria}${v};`).join('\n');

/** Arma el CSS con todos los valores. Cada grupo de valores.json da variables --grupo-nombre. */
export function generarCss(valores: Valores): string {
  const { color } = valores;
  const nombres = new Set(Object.values(color).flatMap((c) => Object.keys(c)));
  const distintos = [...nombres].filter((n) => Object.values(color).some((c) => !c[n]));
  if (distintos.length) throw new Error(`Colores que faltan en algún modo: ${distintos.join(', ')}`);

  const grupos = Object.entries(valores).filter(([grupo]) => grupo !== 'color' && grupo !== 'pares');
  const comunes = grupos.flatMap(([grupo, lista]) =>
    Object.entries(lista as Record<string, string>).map(([nombre, valor]) => `--${grupo}-${nombre}: ${valor}`),
  );
  const colores = (modo: 'claro' | 'oscuro') => [
    // "only" evita que el navegador oscurezca por su cuenta el modo claro.
    `color-scheme: ${modo === 'claro' ? 'only light' : 'dark'}`,
    ...Object.entries(color[modo]).map(([nombre, valor]) => `--color-${nombre}: ${valor}`),
  ];
  const forzados = Object.entries(color.forzado).map(([nombre, valor]) => `--color-${nombre}: ${valor}`);
  const quietas = Object.keys(valores.duracion as Record<string, string>).map((n) => `--duracion-${n}: 0ms`);

  return `/* Generado con "npm run valores" desde valores/valores.json. No editar a mano. */
:root {
${bloque([...comunes, ...colores('claro')], '  ')}
}

@media (prefers-color-scheme: dark) {
  :root:not([data-tema='claro']) {
${bloque(colores('oscuro'), '    ')}
  }
}

:root[data-tema='oscuro'] {
${bloque(colores('oscuro'), '  ')}
}

@media (prefers-reduced-motion: reduce) {
  :root {
${bloque(quietas, '    ')}
  }
}

/* El triple :root le gana al tema elegido a mano. */
@media (forced-colors: active) {
  :root:root:root {
${bloque(forzados, '    ')}
  }
}
`;
}

/** Git puede cambiar los finales de línea al clonar en Windows: eso no es un cambio de contenido. */
export function mismoTexto(a: string, b: string): boolean {
  const normalizar = (t: string) => t.replaceAll('\r\n', '\n');
  return normalizar(a) === normalizar(b);
}

const declaraciones = (css: string) =>
  [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\{([^{}]*)\}/g)]
    .flatMap((m) => (m[1] ?? '').split(';'))
    .map((d) => d.trim())
    .filter((d) => d.includes(':'))
    .map((d) => {
      const corte = d.indexOf(':');
      return { propiedad: d.slice(0, corte).trim(), valor: d.slice(corte + 1).trim() };
    });

/** Nombres de las variables que declara una hoja de estilo. */
export function variablesDe(css: string): string[] {
  return declaraciones(css).map((d) => d.propiedad).filter((p) => p.startsWith('--'));
}

const PALABRAS = /^(none|transparent|currentcolor|inherit|initial|unset|solid|dashed|dotted|double|inset|circle|ellipse|center|top|left|right|bottom|at|to|repeat|no-repeat|(repeating-)?(linear|radial|conic)-gradient|url|calc|min|max|clamp|px|r?em|deg|v[wh])$/i;
const CON_COLOR = /^(color|background|fill|stroke|border|outline|box-shadow|text-shadow|caret-color|accent-color)$|^(background|border|outline|text-decoration|text-emphasis)(-.+)?-color$|^border-(top|right|bottom|left|block|inline)(-(start|end))?$/;
const CON_MEDIDA = /^(font|font-size|line-height|(padding|margin)(-.+)?|(row-|column-)?gap|border(-.+)?|outline(-width)?|transition(-.+)?|animation(-.+)?)$/;
const MEDIDA = /(^|[\s(,/*+-])\d*\.?\d+(px|r?em|[dsl]?v[wh]|vmin|vmax|ch|ex|pt|cm|mm|in|m?s)\b/;
const LETRA = /^(font|font-(size|weight|family)|line-height)$/;

/** Reemplaza las variables propias de la hoja por su valor: `--x: 16px` no esconde un 16px. */
function resolver(valor: string, propias: ReadonlyMap<string, string>, vueltas = 5): string {
  const resuelto = valor.replace(/var\((--[\w-]+)[^()]*\)/g, (todo, nombre: string) => propias.get(nombre) ?? todo);
  return resuelto === valor || vueltas === 0 ? resuelto : resolver(resuelto, propias, vueltas - 1);
}

function problema(propiedad: string, valor: string, definidas: ReadonlySet<string>, propias: ReadonlyMap<string, string>): string | undefined {
  const desconocida = [...valor.matchAll(/var\((--[\w-]+)(?!\$)/g)].map((m) => m[1] ?? '').find((v) => !definidas.has(v) && !propias.has(v));
  if (desconocida) return `no existe ${desconocida}`;
  // Lo que queda después de sacar los valores con nombre es lo que se escribió a mano.
  const escrito = resolver(valor, propias).replace(/var\([^()]*\)/g, ' ');
  if (/#[0-9a-f]{3,8}\b|\b(rgb|hsl|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)a?\(/i.test(escrito)) return 'color escrito directo';
  if (CON_COLOR.test(propiedad) && (escrito.match(/[a-z][a-z-]*/gi) ?? []).some((p) => !PALABRAS.test(p))) return 'color escrito directo';
  if (CON_MEDIDA.test(propiedad) && MEDIDA.test(escrito)) return 'medida escrita directo';
  if (/^border-(.+-)?radius$/.test(propiedad) && /[1-9]/.test(escrito)) return 'radio escrito directo';
  if (LETRA.test(propiedad) && !/^\s*(inherit|initial|unset)\s*$/.test(escrito) && /[a-z1-9]/i.test(escrito)) return 'letra escrita directo';
  if (/^animation/.test(propiedad) && /\binfinite\b/.test(escrito)) return 'animación sin fin';
  return undefined;
}

/** Lo que una hoja de estilo escribe directo y tendría que salir de valores.json. */
export function problemasDeEstilo(css: string, definidas: ReadonlySet<string>): string[] {
  const lista = declaraciones(css);
  const propias = new Map(lista.filter((d) => d.propiedad.startsWith('--')).map((d) => [d.propiedad, d.valor]));
  return lista.flatMap(({ propiedad, valor }) => {
    const motivo = problema(propiedad, valor, definidas, propias);
    return motivo ? [`${propiedad}: ${valor} (${motivo})`] : [];
  });
}

/** Lo mismo para `style={{ ... }}` y para los atributos de color de un SVG. Lo que sale de una variable de React no se puede ver acá. */
export function problemasEnLinea(tsx: string, definidas: ReadonlySet<string>): string[] {
  const estilos = [...tsx.matchAll(/style=\{\{([\s\S]*?)\}\}/g)].flatMap((m) =>
    [...(m[1] ?? '').matchAll(/(\w+):\s*(?:'([^']*)'|`([^`]*)`|(\d+))/g)].map(([, clave = '', texto, plantilla, numero]) => [
      clave.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`),
      texto ?? plantilla?.replace(/var\([^)]*\$\{[^}]*\}[^)]*\)|\$\{[^}]*\}/g, ' ') ?? (numero === '0' || clave === 'fontWeight' || clave === 'lineHeight' ? (numero ?? '') : `${numero ?? ''}px`),
    ] as const),
  );
  const atributos = [...tsx.matchAll(/\b(fill|stroke|color)="([^"]*)"/g)].map((m) => [m[1] ?? '', m[2] ?? ''] as const);
  return [...estilos, ...atributos].flatMap(([propiedad, valor]) => {
    const motivo = problema(propiedad, valor, definidas, new Map());
    return motivo ? [`${propiedad}: ${valor} (${motivo})`] : [];
  });
}
