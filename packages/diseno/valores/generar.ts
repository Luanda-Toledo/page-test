// Genera src/estilos/valores.css desde valores.json y mide el contraste de los pares declarados.
// Con --comprobar no escribe: falla si el CSS quedó viejo. En los dos casos falla si un par no llega.
import { readFileSync, writeFileSync } from 'node:fs';
import { medir, MODOS, type Valores } from './contraste.ts';
import { generarCss, mismoTexto } from './css.ts';

const DESTINO = new URL('../src/estilos/valores.css', import.meta.url);
const valores = JSON.parse(readFileSync(new URL('./valores.json', import.meta.url), 'utf8')) as Valores;

const mediciones = medir(valores);
const fallas = mediciones.filter((m) => !m.llega);
for (const f of fallas) {
  console.error(`NO LLEGA  ${f.modo}: ${f.uso} (${f.frente} sobre ${f.fondo}) da ${f.razon.toFixed(2)} y necesita ${f.minimo}`);
}
for (const modo of MODOS) {
  for (const minimo of new Set(valores.pares.map((p) => p.minimo))) {
    const justo = mediciones.filter((m) => m.modo === modo && m.minimo === minimo).reduce((a, b) => (b.razon < a.razon ? b : a));
    // Hacia abajo: nunca muestra más contraste del que hay.
    console.log(`${modo}, mínimo ${minimo}: el más justo es "${justo.uso}", ${(Math.floor(justo.razon * 100) / 100).toFixed(2)}`);
  }
}
console.log(`${mediciones.length} mediciones, ${fallas.length} por debajo del mínimo`);
if (fallas.length) process.exitCode = 1;

const css = generarCss(valores);
if (!process.argv.includes('--comprobar')) {
  writeFileSync(DESTINO, css);
  console.log('src/estilos/valores.css generado');
} else if (!mismoTexto(css, readFileSync(DESTINO, 'utf8'))) {
  console.error('src/estilos/valores.css no está al día. Corré "npm run valores".');
  process.exitCode = 1;
}
