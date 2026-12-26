import type { Meta, StoryObj } from '@storybook/react-vite';
import { en, es } from '../catalogo/textos';
import { BloqueDeCodigo } from './BloqueDeCodigo';
import { CartelDeResultado } from './CartelDeResultado';

const meta = { title: 'Piezas/Cartel de resultado', component: CartelDeResultado, parameters: { layout: 'padded' } } satisfies Meta<typeof CartelDeResultado>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Acierto: Historia = { args: { titulo: 'Correcto. Este es el motivo.', children: <p>{es.motivo}</p> } };
export const Error: Historia = { args: { titulo: 'No es esa. La correcta es la A, y este es el motivo.', children: <p>{es.motivo}</p> } };
export const ConEjemplo: Historia = {
  args: {
    ...Error.args,
    children: <><p>{es.motivo}</p><BloqueDeCodigo codigo={es.codigo} etiqueta="Ejemplo en CSS" leyenda={es.leyenda} /></>,
  },
};
export const TextoLargo: Historia = {
  args: { titulo: 'No es esa. La correcta es la D, "Cross-browser Style Sheets", y este es el motivo.', children: <><p>{es.motivo}</p><p>{es.motivo}</p><p>{es.motivo}</p></> },
};
export const EnIngles: Historia = {
  name: 'En inglés',
  args: {
    titulo: 'Not that one. The correct answer is A, and here is why.',
    children: <><p>{en.motivo}</p><BloqueDeCodigo codigo={en.codigo} etiqueta="CSS example" leyenda={en.leyenda} /></>,
  },
  parameters: { idioma: 'en' },
};
