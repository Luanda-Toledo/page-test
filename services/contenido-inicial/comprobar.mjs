// Comprueba los datos de esta carpeta. Uso: node comprobar.mjs
import { readFileSync, readdirSync } from 'node:fs';

const PREGUNTAS = {
  css: 10, hardware: 10, html: 10, internet: 30, java: 33,
  javascript: 18, 'pagina-web': 14, programacion: 29, software: 10,
};
const MATERIAL = {
  JAVA: 14, JAVASCRIPT: 10, CSS: 8, HTML: 8, PROGRAMACION: 11,
  'PAGINA WEB': 4, SOFTWARE: 5, HARDWARE: 6, INTERNET: 5,
};

const errores = [];
const exigir = (condicion, mensaje) => { if (!condicion) errores.push(mensaje); };

// Un elemento nulo se informa y se cambia por uno vacío, para seguir revisando el resto.
const sinNulos = (lista, donde) => lista.map((dato, i) => dato ?? (errores.push(`${donde}: el elemento ${i + 1} es nulo`), {}));

function leer(archivo) {
  try {
    const bytes = readFileSync(new URL(archivo, import.meta.url));
    const datos = JSON.parse(new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes));
    if (Array.isArray(datos)) return sinNulos(datos, archivo);
    errores.push(`${archivo}: no es una lista`);
  } catch (error) {
    errores.push(`${archivo}: no se puede leer (${error.message})`);
  }
  return [];
}

function revisarCampos(objeto, campos, donde) {
  exigir(Object.keys(objeto).join() === campos.join(), `${donde}: los campos no son ${campos.join(', ')}`);
}

// Caracteres de reemplazo o de control, UTF-8 leído como otra codificación y entidades HTML.
const ROTO = /[\uFFFD\u0000-\u001F\u007F-\u009F]|[ÃÂ][\u0080-\u00BF]|&(#\w+|[a-z]+);/i;

function revisarTexto(texto, donde) {
  const valido = typeof texto === 'string' && texto !== '' && texto === texto.trim();
  exigir(valido, `${donde}: texto vacío o con espacios de más`);
  exigir(!ROTO.test(texto), `${donde}: caracteres rotos en "${texto}"`);
}

const esperados = [...Object.keys(PREGUNTAS).map((tema) => `${tema}.json`), 'material-de-estudio.json'].sort();
const presentes = readdirSync(new URL('.', import.meta.url)).filter((archivo) => archivo.endsWith('.json')).sort();
exigir(presentes.join() === esperados.join(), `archivos: se esperaban ${esperados.join(', ')}`);

let total = 0;
for (const [tema, cantidad] of Object.entries(PREGUNTAS)) {
  const preguntas = leer(`${tema}.json`);
  total += preguntas.length;
  exigir(preguntas.length === cantidad, `${tema}: hay ${preguntas.length} preguntas y se esperaban ${cantidad}`);

  preguntas.forEach((pregunta, i) => {
    // El identificador sale del tema y la posición: así no puede repetirse ni faltar ninguno.
    const id = `${tema}-${String(i + 1).padStart(2, '0')}`;
    revisarCampos(pregunta, ['id', 'numero', 'enunciado', 'opciones', 'correcta'], id);
    exigir(pregunta.id === id, `${id}: el id es "${pregunta.id}"`);
    exigir(pregunta.numero === i + 1, `${id}: el número es ${pregunta.numero}`);
    revisarTexto(pregunta.enunciado, id);

    const opciones = Array.isArray(pregunta.opciones) ? sinNulos(pregunta.opciones, id) : [];
    exigir(opciones.length >= 2, `${id}: tiene menos de dos opciones`);
    for (const opcion of opciones) {
      revisarCampos(opcion, ['letra', 'texto'], `${id}, opción ${opcion.letra}`);
      exigir(/^[a-e]$/.test(opcion.letra), `${id}: letra "${opcion.letra}" no válida`);
      revisarTexto(opcion.texto, `${id}, opción ${opcion.letra}`);
    }
    const letras = opciones.map((opcion) => opcion.letra);
    exigir(new Set(letras).size === letras.length, `${id}: letras repetidas (${letras.join(', ')})`);
    exigir(
      typeof pregunta.correcta === 'string' && letras.includes(pregunta.correcta),
      `${id}: la correcta "${pregunta.correcta}" no es una de sus opciones`,
    );
  });
}

const material = leer('material-de-estudio.json');
for (const [tema, cantidad] of Object.entries(MATERIAL)) {
  const hay = material.filter((recurso) => recurso.tema === tema).length;
  exigir(hay === cantidad, `material de ${tema}: hay ${hay} y se esperaban ${cantidad}`);
}
const enlaces = new Set();
for (const recurso of material) {
  const donde = `material "${recurso.titulo}"`;
  revisarCampos(recurso, ['tema', 'tipo', 'titulo', 'enlace', 'fuente'], donde);
  exigir(recurso.tema in MATERIAL, `${donde}: tema "${recurso.tema}" desconocido`);
  for (const campo of ['tipo', 'titulo', 'fuente']) revisarTexto(recurso[campo], donde);
  exigir(
    /^https?:\/\/[^\s"<>]+$/.test(recurso.enlace) && URL.canParse(recurso.enlace),
    `${donde}: enlace mal formado "${recurso.enlace}"`,
  );
  exigir(!enlaces.has(recurso.enlace), `${donde}: enlace repetido`);
  enlaces.add(recurso.enlace);
}

if (errores.length > 0) {
  console.error(errores.join('\n'));
  console.error(`\n${errores.length} errores`);
  process.exit(1);
}
console.log(`Bien: ${total} preguntas y ${material.length} recursos de estudio`);
