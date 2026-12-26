import type { Meta, StoryObj } from '@storybook/react-vite';
import { Logro, type LogroProps } from './Logro';

const marcas = (m: string): LogroProps['marcas'] => Array.from(m, (x) => (x === '+' ? 'correcta' : 'incorrecta'));

const meta = {
  title: 'Piezas/Logro',
  component: Logro,
  args: { tema: 'html', titulo: 'HTML completo', texto: 'Respondiste las 10 preguntas y acertaste 9.', marcas: marcas('++++++-+++') },
} satisfies Meta<typeof Logro>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Normal: Historia = {};
export const SinErrores: Historia = { args: { texto: 'Respondiste las 10 preguntas y acertaste todas.', marcas: marcas('++++++++++') } };
export const ConTreintaYTres: Historia = {
  args: { tema: 'java', titulo: 'Java completo', texto: 'Respondiste las 33 preguntas y acertaste 27.', marcas: marcas('++++-+++++-+++++-++++-+++-++++-++') },
};
export const TextoLargo: Historia = {
  args: { tema: 'programacion', titulo: 'Programación orientada a objetos completo', texto: 'Respondiste las 10 preguntas y acertaste 9. Podés volver a la que fallaste cuando quieras: queda guardada para repasar.' },
};
export const EnIngles: Historia = {
  name: 'En inglés', args: { titulo: 'HTML complete', texto: 'You answered all 10 questions and got 9 right.' }, parameters: { idioma: 'en' } };
