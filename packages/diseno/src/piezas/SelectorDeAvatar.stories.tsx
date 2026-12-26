import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent } from 'storybook/test';
import { en, es } from '../catalogo/textos';
import { SelectorDeAvatar } from './SelectorDeAvatar';

const meta = {
  title: 'Piezas/Selector de avatar',
  component: SelectorDeAvatar,
  parameters: { layout: 'padded' },
  args: { leyenda: es.elegirAvatar, nombres: es.avatares, elegido: null },
} satisfies Meta<typeof SelectorDeAvatar>;
export default meta;
type Historia = StoryObj<typeof meta>;

/** Se elige con el mouse o con el teclado, siempre de la colección. */
export const ParaElegir: Historia = {
  render: function ParaElegir(args) {
    const [elegido, setElegido] = useState(args.elegido);
    return <SelectorDeAvatar {...args} elegido={elegido} onElegir={setElegido} />;
  },
};
export const Elegido: Historia = { ...ParaElegir, args: { elegido: 'medusa' } };
export const Foco: Historia = {
  ...Elegido,
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('radio', { name: es.avatares.medusa })).toHaveFocus();
  },
};
export const Deshabilitado: Historia = { args: { elegido: 'medusa', deshabilitado: true } };
export const TextoLargo: Historia = {
  args: {
    elegido: 'medusa',
    leyenda: 'Elegí el avatar que van a ver las demás personas al lado de tu nombre',
    nombres: { ...es.avatares, medusa: 'Medusa luminiscente de las profundidades', armadillo: 'Electroencefalografista' },
  },
};
export const EnIngles: Historia = {
  name: 'En inglés',
  args: { leyenda: en.elegirAvatar, nombres: en.avatares, elegido: 'medusa' },
  parameters: { idioma: 'en' },
};
