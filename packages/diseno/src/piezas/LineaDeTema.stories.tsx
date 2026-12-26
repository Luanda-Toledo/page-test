import type { Meta, StoryObj } from '@storybook/react-vite';
import { userEvent } from 'storybook/test';
import { Campo } from './Campo';
import { LineaDeTema } from './LineaDeTema';
import { TEMAS, type Tema } from './signos';

const NOMBRES: Record<Tema, string> = {
  java: 'Java', internet: 'Internet', programacion: 'Programación', javascript: 'JavaScript', pagina: 'Página web',
  css: 'CSS', html: 'HTML', software: 'Software', hardware: 'Hardware',
};

const meta = {
  title: 'Piezas/Línea de tema',
  component: LineaDeTema,
  args: { href: '#javascript', tema: 'javascript', nombre: 'JavaScript', cantidad: '18 preguntas', avance: 'Sin empezar', estado: 'sin-empezar' },
  decorators: [(Story) => <Campo><div className="a-lo-ancho"><Story /></div></Campo>],
} satisfies Meta<typeof LineaDeTema>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const SinEmpezar: Historia = {};
export const EnCurso: Historia = { args: { avance: '2 de 18, 1 correcta', estado: 'en-curso' } };
export const Completo: Historia = { args: { href: '#css', tema: 'css', nombre: 'CSS', cantidad: '10 preguntas', avance: 'Completo, 7 correctas', estado: 'completo' } };
export const Foco: Historia = { play: async () => { await userEvent.tab(); } };
export const TextoLargo: Historia = {
  args: { tema: 'programacion', nombre: 'Programación orientada a objetos y estructuras de datos', cantidad: '29 preguntas', avance: '12 de 29, 10 correctas', estado: 'en-curso' },
};
export const TodosLosSignos: Historia = {
  render: (args) => <>{TEMAS.map((tema) => <LineaDeTema key={tema} {...args} href={`#${tema}`} tema={tema} nombre={NOMBRES[tema]} />)}</>,
};
export const EnIngles: Historia = {
  name: 'En inglés', args: { cantidad: '18 questions', avance: '2 of 18, 1 correct', estado: 'en-curso' }, parameters: { idioma: 'en' } };
