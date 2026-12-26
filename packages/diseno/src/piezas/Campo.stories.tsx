import type { Meta, StoryObj } from '@storybook/react-vite';
import { Boton } from './Boton';
import { Campo } from './Campo';

const contenido = (texto: string, accion: string) => (
  <div className="a-lo-ancho" style={{ paddingBlock: 'var(--espacio-6)' }}>
    <p style={{ marginBottom: 'var(--espacio-5)' }}>{texto}</p>
    <Boton href="#lista" flecha="abajo">{accion}</Boton>
  </div>
);

const meta = {
  title: 'Piezas/Campo',
  component: Campo,
  args: { children: contenido('Respondé, mirá en qué fallaste y volvé a intentarlo.', 'Elegir un cuestionario') },
} satisfies Meta<typeof Campo>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Normal: Historia = {};
export const EnIngles: Historia = {
  name: 'En inglés',
  args: { children: contenido('Answer, see what you got wrong and try again.', 'Choose a quiz') },
  parameters: { idioma: 'en' },
};
