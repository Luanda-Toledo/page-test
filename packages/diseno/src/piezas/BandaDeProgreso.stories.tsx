import type { Meta, StoryObj } from '@storybook/react-vite';
import { BandaDeProgreso } from './BandaDeProgreso';
import { Boton } from './Boton';

const meta = {
  title: 'Piezas/Banda de progreso',
  component: BandaDeProgreso,
  args: {
    titulo: 'Tu progreso',
    hechas: 22,
    total: 164,
    texto: <><b>22 de 164</b> preguntas respondidas</>,
    children: <Boton href="#javascript" flecha="derecha">Seguir con JavaScript</Boton>,
  },
} satisfies Meta<typeof BandaDeProgreso>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const EnCurso: Historia = {};
export const ConNota: Historia = { args: { nota: 'Los avances que se ven acá son un ejemplo.' } };
export const Vacia: Historia = {
  name: 'Vacía',
  args: { hechas: 0, texto: 'Todavía no respondiste ninguna. Podés empezar por la que quieras.', children: <Boton href="#lista" flecha="derecha">Elegir un cuestionario</Boton> },
};
export const RecienEmpezada: Historia = { name: 'Recién empezada', args: { hechas: 1, texto: <><b>1 de 164</b> preguntas respondidas</> } };
export const CasiCompleta: Historia = { args: { hechas: 163, texto: <><b>163 de 164</b> preguntas respondidas</> } };
export const Completa: Historia = { args: { hechas: 164, texto: <><b>164 de 164</b> preguntas respondidas</>, children: undefined } };
export const TextoLargo: Historia = {
  args: { titulo: 'Tu progreso en los nueve cuestionarios de programación e informática', children: <Boton href="#seguir" flecha="derecha">Seguir con Programación orientada a objetos</Boton> },
};
export const EnIngles: Historia = {
  name: 'En inglés',
  args: { titulo: 'Your progress', texto: <><b>22 of 164</b> questions answered</>, children: <Boton href="#javascript" flecha="derecha">Continue JavaScript</Boton> },
  parameters: { idioma: 'en' },
};
