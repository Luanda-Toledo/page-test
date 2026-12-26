import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { Boton } from './Boton';
import { Campo } from './Campo';

const meta = { title: 'Piezas/Botón', component: Boton, parameters: { layout: 'padded' } } satisfies Meta<typeof Boton>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Normal: Historia = { args: { children: 'Responder' } };
export const ComoEnlace: Historia = { args: { children: 'Siguiente pregunta', href: '#siguiente', flecha: 'derecha' } };
export const FlechaAbajo: Historia = { args: { children: 'Elegir un cuestionario', href: '#lista', flecha: 'abajo' } };
export const Foco: Historia = {
  args: { children: 'Responder' },
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button')).toHaveFocus();
  },
};
export const Deshabilitado: Historia = { args: { children: 'Responder', disabled: true } };
export const TextoLargo: Historia = {
  args: { children: 'Volver a intentar las preguntas de programación que fallaste la semana pasada', flecha: 'derecha' },
};
export const SobreElCampo: Historia = {
  args: { children: 'Elegir un cuestionario', href: '#lista', flecha: 'abajo' },
  decorators: [(Story) => <Campo><div style={{ padding: 'var(--espacio-5)' }}><Story /></div></Campo>],
};
export const EnIngles: Historia = {
  name: 'En inglés', args: { children: 'Next question', href: '#next', flecha: 'derecha' }, parameters: { idioma: 'en' } };
