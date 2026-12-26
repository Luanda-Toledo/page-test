import type { Meta, StoryObj } from '@storybook/react-vite';
import { Campo } from './Campo';
import { Logo } from './Logo';

const meta = { title: 'Piezas/Logo', component: Logo, args: { etiqueta: 'Infotest' }, parameters: { layout: 'padded' } } satisfies Meta<typeof Logo>;
export default meta;
type Historia = StoryObj<typeof meta>;

const enCampo: Historia['decorators'] = [(Story) => <Campo><div style={{ padding: 'var(--espacio-5)' }}><Story /></div></Campo>];

export const Completo: Historia = {};
export const CompletoSobreElCampo: Historia = { decorators: enCampo };
export const CompletoEnUnColor: Historia = { args: { unColor: true } };
export const Simbolo: Historia = {
  name: 'Símbolo', args: { variante: 'simbolo' } };
export const SimboloSobreElCampo: Historia = {
  name: 'Símbolo sobre el campo', args: { variante: 'simbolo' }, decorators: enCampo };
export const SimboloEnUnColor: Historia = {
  name: 'Símbolo en un color', args: { variante: 'simbolo', unColor: true } };
/** El archivo para la pestaña del navegador, en su tamaño real y ampliado. */
export const Favicon: Historia = {
  render: () => (
    <p style={{ display: 'flex', gap: 'var(--espacio-5)', alignItems: 'center' }}>
      {[16, 32, 128].map((lado) => <img key={lado} src="./logo/favicon-16.svg" width={lado} height={lado} alt={`Infotest, ${lado} px`} />)}
    </p>
  ),
};
