import type { Meta, StoryObj } from '@storybook/react-vite';
import { userEvent } from 'storybook/test';
import { en, es } from '../catalogo/textos';
import { BloqueDeCodigo } from './BloqueDeCodigo';

const meta = {
  title: 'Piezas/Bloque de código',
  component: BloqueDeCodigo,
  parameters: { layout: 'padded' },
  args: { codigo: es.codigo, etiqueta: 'Ejemplo en CSS' },
} satisfies Meta<typeof BloqueDeCodigo>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Normal: Historia = {};
export const ConLeyenda: Historia = { args: { leyenda: es.leyenda } };
export const Foco: Historia = { play: async () => { await userEvent.tab(); } };
export const RenglonLargo: Historia = {
  name: 'Renglón largo',
  args: { etiqueta: 'Ejemplo en Java', codigo: 'public static void main(String[] args) { System.out.println("Hola, " + args[0] + ". Hoy es un buen día para practicar un rato."); }' },
};
export const EnIngles: Historia = {
  name: 'En inglés', args: { codigo: en.codigo, etiqueta: 'CSS example', leyenda: en.leyenda }, parameters: { idioma: 'en' } };
