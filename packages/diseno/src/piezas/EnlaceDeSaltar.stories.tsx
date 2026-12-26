import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { EnlaceDeSaltar } from './EnlaceDeSaltar';

const meta = {
  title: 'Piezas/Enlace de saltar',
  component: EnlaceDeSaltar,
  args: { href: '#contenido', children: 'Ir al contenido' },
  render: (args) => (
    <>
      <EnlaceDeSaltar {...args} />
      <main id="contenido" tabIndex={-1} style={{ padding: 'var(--espacio-7) var(--espacio-4)' }}>
        <p>{args.children === 'Ir al contenido' ? 'Está escondido. Aparece con la tecla Tab.' : 'It is hidden. It shows up with the Tab key.'}</p>
      </main>
    </>
  ),
} satisfies Meta<typeof EnlaceDeSaltar>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const Escondido: Historia = {};
export const Foco: Historia = {
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link')).toHaveFocus();
  },
};
export const EnIngles: Historia = {
  name: 'En inglés', ...Foco, args: { children: 'Skip to content' }, parameters: { idioma: 'en' } };
