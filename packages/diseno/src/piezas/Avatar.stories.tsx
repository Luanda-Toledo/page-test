import type { Meta, StoryObj } from '@storybook/react-vite';
import { en, es } from '../catalogo/textos';
import { Avatar, type AvatarProps } from './Avatar';
import { AVATARES, type IdDeAvatar } from './avatares';

const meta = { title: 'Piezas/Avatar', component: Avatar, args: { id: 'rana', nombre: 'Rana' }, parameters: { layout: 'padded' } } satisfies Meta<typeof Avatar>;
export default meta;
type Historia = StoryObj<typeof meta>;

const lista = { display: 'flex', flexWrap: 'wrap', gap: 'var(--espacio-4)', listStyle: 'none' } as const;
const coleccion = (nombres: Record<IdDeAvatar, string>) => (
  <ul style={lista}>
    {AVATARES.map((id) => <li key={id} style={{ display: 'grid', justifyItems: 'center', width: '10rem', textAlign: 'center' }}><Avatar id={id} tamano={128} />{nombres[id]}</li>)}
  </ul>
);

export const Uno: Historia = {};
export const Todos: Historia = { render: () => coleccion(es.avatares) };
export const EnIngles: Historia = { name: 'En inglés', render: () => coleccion(en.avatares), parameters: { idioma: 'en' } };
const TAMANOS: NonNullable<AvatarProps['tamano']>[] = [128, 64, 48, 32, 24];
export const Tamanos: Historia = {
  name: 'Tamaños',
  render: () => (
    <>
      {TAMANOS.map((tamano) => (
        <section key={tamano} aria-label={`${tamano} px`} style={{ marginBottom: 'var(--espacio-5)' }}>
          <p>{tamano} px</p>
          <div style={lista}>{AVATARES.map((id) => <Avatar key={id} id={id} tamano={tamano} />)}</div>
        </section>
      ))}
    </>
  ),
};
/** Al lado del nombre es decorativo: el lector de pantalla no lo repite. */
export const AlLadoDelNombre: Historia = {
  render: () => <p style={{ display: 'flex', gap: 'var(--espacio-3)', alignItems: 'center' }}><Avatar id="mapache" tamano={32} />Ariel Núñez</p>,
};
/** Si el servidor manda uno que esta versión no conoce, se ve el murciélago. */
export const Desconocido: Historia = { args: { id: 'dragon' as IdDeAvatar, nombre: 'Avatar' } };
