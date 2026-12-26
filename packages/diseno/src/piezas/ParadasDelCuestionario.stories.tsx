import type { Meta, StoryObj } from '@storybook/react-vite';
import { ParadasDelCuestionario, type EstadoDeParada } from './ParadasDelCuestionario';

const hasta = (respondidas: EstadoDeParada[], total: number) =>
  [...respondidas, ...Array.from({ length: total - respondidas.length }, (): EstadoDeParada => 'pendiente')];

const meta = {
  title: 'Piezas/Paradas del cuestionario',
  component: ParadasDelCuestionario,
  args: {
    tema: 'JavaScript',
    posicion: 'Pregunta 2 de 18',
    descripcion: '1 correcta, 1 incorrecta, 16 sin responder',
    paradas: hasta(['correcta', 'incorrecta'], 18),
    actual: 1,
  },
} satisfies Meta<typeof ParadasDelCuestionario>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const EnCurso: Historia = {};
export const SinResponder: Historia = { args: { posicion: 'Pregunta 1 de 18', descripcion: '18 sin responder', paradas: hasta([], 18), actual: 0 } };
export const Completo: Historia = {
  args: {
    tema: 'CSS',
    posicion: 'Pregunta 10 de 10',
    descripcion: '7 correctas, 3 incorrectas',
    paradas: Array.from('++-+++-++-', (m) => (m === '+' ? 'correcta' : 'incorrecta')),
    actual: 9,
  },
};
/** Java es el cuestionario más largo que hay. En un teléfono sigue en otro renglón. */
export const ConTreintaYTres: Historia = {
  args: {
    tema: 'Java',
    posicion: 'Pregunta 33 de 33',
    descripcion: '26 correctas, 7 incorrectas',
    paradas: Array.from({ length: 33 }, (_, i) => (i % 5 === 3 ? 'incorrecta' : 'correcta')),
    actual: 32,
  },
};
export const EnIngles: Historia = {
  name: 'En inglés',
  args: { posicion: 'Question 2 of 18', descripcion: '1 correct, 1 incorrect, 16 unanswered' },
  parameters: { idioma: 'en' },
};
