import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent } from 'storybook/test';
import { corregidas, en, es } from '../catalogo/textos';
import { OpcionesDeRespuesta } from './OpcionesDeRespuesta';

const meta = {
  title: 'Piezas/Opciones de respuesta',
  component: OpcionesDeRespuesta,
  parameters: { layout: 'padded' },
  args: { leyenda: es.pregunta, opciones: es.opciones, elegida: null },
} satisfies Meta<typeof OpcionesDeRespuesta>;
export default meta;
type Historia = StoryObj<typeof meta>;

/** Se puede elegir con el mouse o con el teclado. No muestra si está bien: eso llega del servidor. */
export const ParaElegir: Historia = {
  render: function ParaElegir(args) {
    const [elegida, setElegida] = useState(args.elegida);
    return <OpcionesDeRespuesta {...args} elegida={elegida} onElegir={setElegida} />;
  },
};
export const Foco: Historia = {
  ...ParaElegir,
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getAllByRole('radio')[0]).toHaveFocus();
  },
};
export const Elegida: Historia = { args: { elegida: 'b' } };
export const Deshabilitadas: Historia = { args: { elegida: 'b', deshabilitadas: true } };
export const Acierto: Historia = { args: { elegida: 'a', opciones: corregidas(es, 'a', 'a'), deshabilitadas: true } };
export const Error: Historia = { args: { elegida: 'b', opciones: corregidas(es, 'a', 'b'), deshabilitadas: true } };
export const ErrorEnLaPrimera: Historia = { args: { elegida: 'a', opciones: corregidas(es, 'd', 'a'), deshabilitadas: true } };
export const ErrorEnLaUltima: Historia = {
  name: 'Error en la última', args: { elegida: 'd', opciones: corregidas(es, 'c', 'd'), deshabilitadas: true } };
export const SinResponder: Historia = { args: { opciones: corregidas(es, 'c', null), deshabilitadas: true } };
const larga = 'Una estructura en la que cada elemento guarda una referencia al siguiente, y para llegar al último hay que pasar antes por todos los demás, de a uno.';
export const TextoLargo: Historia = {
  args: {
    elegida: 'b',
    opciones: corregidas({ ...es, opciones: es.opciones.map((o) => ({ ...o, texto: larga })) as typeof es.opciones }, 'c', 'b'),
    deshabilitadas: true,
  },
};
export const EnIngles: Historia = {
  name: 'En inglés',
  args: { leyenda: en.pregunta, elegida: 'b', opciones: corregidas(en, 'a', 'b'), deshabilitadas: true },
  parameters: { idioma: 'en' },
};
