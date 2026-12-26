import { expect, it } from 'vitest';

// Una alarma para lo que se escribe sin querer. Leer el código no garantiza nada: quien quiera esquivarla, puede.
const ALARMAS: [string, RegExp][] = [
  ['un input sin un tipo escrito que no sea de archivo', /<input\b(?![^>]*\btype="(radio|checkbox|text|search|email|password|number)")/],
  ['un input con propiedades que no se ven', /<input\b[^>]*\{\.\.\./],
  ['el tipo de archivo', /\btype\b\W{1,6}file\b|['"]file['"]/],
  ['un elemento creado a mano', /\bcreateElement(NS)?\b|\bdangerouslySetInnerHTML\b|\b(inner|outer)HTML\b|\binsertAdjacentHTML\b/],
  ['un elemento que carga algo de afuera', /<(img|image|feImage|picture|source|video|audio|object|embed|iframe|use|foreignObject)\b/],
  ['una imagen por código', /\bnew\s+Image\b|\bcreateImageBitmap\b/],
  ['una dirección para cargar', /\bsrc(Set|set)?\b|\bxlink:?[hH]ref\b|\bdata:\w+\/|\bfetch\(/],
  ['una imagen en el estilo', /\burl\(|\bimage-set\(/],
  ['una API de archivos', /\bshow(Open|Save|Directory)\w*Picker\b|\bFile(Reader|List)?\b|\bdataTransfer\b|\bclipboardData\b/],
  ['soltar o pegar', /\bon(Drop|Paste|DragOver)\w*\b|\bon(drop|paste)\b|['"`](drop|paste|dragover)['"`]/],
];
const alarmasDe = (codigo: string) => ALARMAS.filter(([, patron]) => patron.test(codigo)).map(([nombre]) => nombre);

it.each([
  '<input type="file" />',
  "<input type={'file'} />",
  "const tipo = 'file';",
  '<input className="a" type={tipo} />',
  '<input name="foto" />',
  '<input type="text" {...resto} />',
  "campo.type = 'file';",
  "createElement('img')",
  "document.createElement('input')",
  'const foto = new Image();',
  '<img alt="" />',
  '<image href={foto} />',
  '<use xlinkHref={foto} />',
  '<g xlinkHref={foto} />',
  'background: url(foto.png);',
  'background: image-set("foto.png" 1x);',
  'await window.showOpenFilePicker();',
  "zona.addEventListener('drop', recibir);",
  "zona.addEventListener('paste', recibir);",
  '<div onDrop={recibir} />',
  '<div onPaste={recibir} />',
  '<div dangerouslySetInnerHTML={{ __html: html }} />',
])('la alarma suena con: %s', (codigo) => {
  expect(alarmasDe(codigo)).not.toEqual([]);
});

it.each(['<input className="a" type="radio" onChange={() => elegir(id)} />', '<a href={href}>Perfil</a>', '<button type="button" {...resto} />'])(
  'la alarma no suena con: %s',
  (codigo) => { expect(alarmasDe(codigo)).toEqual([]); },
);

it('ninguna pieza pide un archivo ni carga una imagen', () => {
  const fuentes = Object.entries(import.meta.glob<string>(['./*.{ts,tsx,css}', '!./*.test.tsx', '!./*.stories.tsx'], { eager: true, query: '?raw', import: 'default' }));
  expect(fuentes.map(([ruta]) => ruta)).toEqual(expect.arrayContaining(['./Avatar.tsx', './avatares.tsx', './SelectorDeAvatar.tsx', './SelectorDeAvatar.module.css']));
  expect(fuentes.filter(([, codigo]) => !codigo.trim()), 'una fuente vacía no se revisó').toEqual([]);
  expect(fuentes.flatMap(([ruta, codigo]) => alarmasDe(codigo).map((a) => `${ruta}: ${a}`))).toEqual([]);
});
