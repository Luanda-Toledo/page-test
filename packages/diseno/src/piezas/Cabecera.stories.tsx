import type { Meta, StoryObj } from '@storybook/react-vite';
import { userEvent } from 'storybook/test';
import { en, es } from '../catalogo/textos';
import { Cabecera } from './Cabecera';

const meta = { title: 'Piezas/Cabecera', component: Cabecera, args: es.cabecera } satisfies Meta<typeof Cabecera>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Normal: Historia = {};
export const SinPaginaActual: Historia = {
  name: 'Sin página actual', args: { enlaces: es.cabecera.enlaces.map((e) => ({ ...e, actual: false })) } };
export const Foco: Historia = {
  play: async () => {
    await userEvent.tab();
    await userEvent.tab();
  },
};
export const TextoLargo: Historia = {
  args: { enlaces: [...es.cabecera.enlaces, { texto: 'Preguntas para repasar', href: '#repasar' }, { texto: 'Configuración de la cuenta', href: '#cuenta' }] },
};
export const EnIngles: Historia = {
  name: 'En inglés', args: en.cabecera, parameters: { idioma: 'en' } };
