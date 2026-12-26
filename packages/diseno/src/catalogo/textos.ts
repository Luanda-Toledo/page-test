import type { Opcion } from '../piezas/OpcionesDeRespuesta';

// Textos de ejemplo del catálogo: la pregunta 1 de services/contenido-inicial/css.json.
// Las piezas no tienen textos propios: los reciben.
const correcta = (o: Opcion, rotulo: string): Opcion => ({ ...o, estado: 'correcta', rotulo });
const incorrecta = (o: Opcion, rotulo: string): Opcion => ({ ...o, estado: 'incorrecta', rotulo });

const opciones = (textos: [string, string, string, string]): [Opcion, Opcion, Opcion, Opcion] => [
  { id: 'a', letra: 'A', texto: textos[0] },
  { id: 'b', letra: 'B', texto: textos[1] },
  { id: 'c', letra: 'C', texto: textos[2] },
  { id: 'd', letra: 'D', texto: textos[3] },
];

export const es = {
  cabecera: {
    inicio: { href: '#inicio', etiqueta: 'Infotest, inicio' },
    menu: 'Principal',
    enlaces: [
      { texto: 'Cuestionarios', href: '#cuestionarios', actual: true },
      { texto: 'Material', href: '#material' },
      { texto: 'Entrar', href: '#entrar' },
    ],
  },
  pregunta: '¿Qué significa CSS?',
  opciones: opciones([
    'Cascading Style Sheets (hojas de estilo en cascada).',
    'Color Style Sheets (hojas de estilo de color).',
    'Code of Style Sheets (código de hojas de estilo).',
    'Cross-browser Style Sheets (hojas de estilo multinavegador).',
  ]),
  rotulos: { correcta: 'Correcta', acertada: 'Tu respuesta, correcta', fallada: 'Tu respuesta, incorrecta' },
  motivo:
    'La cascada es la forma en que el navegador elige qué estilo aplicar cuando varias reglas apuntan al mismo elemento. Si pesan lo mismo, gana la que está escrita más abajo.',
  codigo: 'p { color: blue; }\np { color: green; }',
  leyenda: 'El párrafo se ve verde: vale la segunda regla.',
  elegirAvatar: 'Elegí tu avatar',
  avatares: {
    murcielago: 'Murciélago',
    medusa: 'Medusa',
    rana: 'Rana',
    caracol: 'Caracol',
    oruga: 'Oruga',
    'pez-linterna': 'Pez linterna',
    polilla: 'Polilla',
    salamandra: 'Salamandra',
    mantarraya: 'Mantarraya',
    'caballito-de-mar': 'Caballito de mar',
    armadillo: 'Armadillo',
    mapache: 'Mapache',
  },
};

export const en: typeof es = {
  cabecera: {
    inicio: { href: '#home', etiqueta: 'Infotest, home' },
    menu: 'Main',
    enlaces: [
      { texto: 'Quizzes', href: '#quizzes', actual: true },
      { texto: 'Study', href: '#study' },
      { texto: 'Sign in', href: '#sign-in' },
    ],
  },
  pregunta: 'What does CSS stand for?',
  opciones: opciones(['Cascading Style Sheets.', 'Color Style Sheets.', 'Code of Style Sheets.', 'Cross-browser Style Sheets.']),
  rotulos: { correcta: 'Correct', acertada: 'Your answer, correct', fallada: 'Your answer, incorrect' },
  motivo:
    'The cascade is how the browser picks a style when several rules target the same element. If they weigh the same, the one written last wins.',
  codigo: 'p { color: blue; }\np { color: green; }',
  leyenda: 'The paragraph is green: the second rule applies.',
  elegirAvatar: 'Choose your avatar',
  avatares: {
    murcielago: 'Bat',
    medusa: 'Jellyfish',
    rana: 'Frog',
    caracol: 'Snail',
    oruga: 'Caterpillar',
    'pez-linterna': 'Anglerfish',
    polilla: 'Moth',
    salamandra: 'Salamander',
    mantarraya: 'Manta ray',
    'caballito-de-mar': 'Seahorse',
    armadillo: 'Armadillo',
    mapache: 'Raccoon',
  },
};

/** Arma las opciones ya corregidas. En el sitio, este dato llega del servidor. */
export function corregidas(t: typeof es, idCorrecta: string, idElegida: string | null): Opcion[] {
  return t.opciones.map((o) => {
    if (o.id === idCorrecta) return correcta(o, o.id === idElegida ? t.rotulos.acertada : t.rotulos.correcta);
    return o.id === idElegida ? incorrecta(o, t.rotulos.fallada) : o;
  });
}
