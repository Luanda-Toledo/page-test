import type { Meta, StoryObj } from '@storybook/react-vite';
import { medir, MODOS, type Valores } from '../../valores/contraste';
import json from '../../valores/valores.json';
import estilos from './Valores.module.css';

// Estas páginas leen valores.json: si cambia un valor, cambian solas.
const valores: Valores = json;
const mediciones = medir(valores);
/** Hacia abajo: nunca muestra más contraste del que hay. */
const razon = (r: number) => (Math.floor(r * 100) / 100).toFixed(2).replace('.', ',');

const meta = { title: 'Valores', decorators: [(Story) => <main className={estilos.pagina}><Story /></main>] } satisfies Meta;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Colores: Historia = {
  render: () => (
    <>
      <h1>Colores</h1>
      <p>Cada color tiene un nombre y dos versiones. Las piezas usan el nombre: el modo elige la versión.</p>
      {MODOS.map((modo) => (
        <section key={modo} aria-label={`Modo ${modo}`}>
          <h2>Modo {modo}</h2>
          <ul className={estilos.muestras}>
            {Object.entries(valores.color[modo]).map(([nombre, valor]) => (
              <li key={nombre}>
                <span className={estilos.muestra} style={{ background: valor }} />
                <b>{nombre}</b>
                <code>{valor}</code>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <h2 id="contrastes">Contrastes medidos</h2>
      <p>WCAG 2.2 pide 4,5 para el texto y 3 para bordes, signos y foco.</p>
      <div className={estilos.tabla} role="group" aria-labelledby="contrastes" tabIndex={0}>
        <table>
          <thead>
            <tr><th scope="col">Uso</th><th scope="col">Colores</th><th scope="col">Mínimo</th>{MODOS.map((m) => <th key={m} scope="col">En {m}</th>)}</tr>
          </thead>
          <tbody>
            {valores.pares.map(({ uso, frente, fondo, minimo }) => (
              <tr key={uso}>
                <th scope="row">{uso}</th>
                <td>{frente} sobre {fondo}</td>
                <td>{String(minimo).replace('.', ',')}</td>
                {mediciones.filter((m) => m.uso === uso).map((m) => <td key={m.modo}>{razon(m.razon)}, {m.llega ? 'llega' : 'no llega'}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  ),
};

export const Letras: Historia = {
  render: () => (
    <>
      <h1>Letras</h1>
      <p style={{ font: 'var(--peso-titulo) var(--tamano-portada) / var(--interlinea-junta) var(--letra-titulo)' }}>Overpass para títulos y texto</p>
      <p style={{ font: 'var(--peso-texto) var(--tamano-grande) / var(--interlinea-codigo) var(--letra-codigo)' }}>Overpass Mono para el código: 0 O 1 l I {'{ } => !='}</p>
      <h2>Tamaños</h2>
      <dl className={estilos.lista}>
        {Object.entries(json.tamano).map(([nombre, valor]) => (
          <div key={nombre}><dt>{nombre}: <code>{valor}</code></dt><dd style={{ fontSize: `var(--tamano-${nombre})` }}>Comprobá qué sabés</dd></div>
        ))}
      </dl>
      <h2>Pesos</h2>
      <dl className={estilos.lista}>
        {Object.entries(json.peso).map(([nombre, valor]) => (
          <div key={nombre}><dt>{nombre}: <code>{valor}</code></dt><dd style={{ fontWeight: `var(--peso-${nombre})` }}>Comprobá qué sabés</dd></div>
        ))}
      </dl>
    </>
  ),
};

const medidas = { espacio: 'Espacios', borde: 'Bordes', corte: 'Esquinas cortadas' } as const;
/** Los grupos que no tienen un dibujo propio en estas páginas. Uno nuevo aparece solo. */
type Grupo = Exclude<keyof typeof json, 'color' | 'pares' | 'tamano' | 'peso' | keyof typeof medidas>;
const CON_DIBUJO = ['color', 'pares', 'tamano', 'peso', ...Object.keys(medidas)];
const OTROS = Object.keys(json).filter((g): g is Grupo => !CON_DIBUJO.includes(g));

export const EspaciosYMedidas: Historia = {
  render: () => (
    <>
      <h1>Espacios y medidas</h1>
      {(Object.keys(medidas) as (keyof typeof medidas)[]).map((grupo) => (
        <section key={grupo} aria-label={medidas[grupo]}>
          <h2>{medidas[grupo]}</h2>
          <dl className={estilos.lista}>
            {Object.entries(json[grupo]).map(([nombre, valor]) => (
              <div key={nombre}><dt>{grupo}-{nombre}: <code>{valor}</code></dt><dd><span className={estilos.barra} style={{ width: `var(--${grupo}-${nombre})` }} /></dd></div>
            ))}
          </dl>
        </section>
      ))}
      {OTROS.map((grupo) => (
        <section key={grupo} aria-label={`Grupo ${grupo}`}>
          <h2>Grupo {grupo}</h2>
          <dl className={estilos.lista}>
            {Object.entries(json[grupo]).map(([nombre, valor]) => (
              <div key={nombre}><dt>{grupo}-{nombre}</dt><dd><code>{valor}</code></dd></div>
            ))}
          </dl>
        </section>
      ))}
    </>
  ),
};
