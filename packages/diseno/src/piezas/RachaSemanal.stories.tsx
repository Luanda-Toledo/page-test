import type { Meta, StoryObj } from '@storybook/react-vite';
import { RachaSemanal, type DiaDeRacha } from './RachaSemanal';

const ES = {
  dias: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'],
  practicado: 'practicaste', sinPractica: 'sin práctica', hoy: 'hoy', rotuloHoy: 'Hoy',
};
const EN: typeof ES = {
  dias: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  practicado: 'practised', sinPractica: 'no practice', hoy: 'today', rotuloHoy: 'Today',
};
/** "p" es un día practicado, "-" uno sin práctica, "h" es hoy y "H" es hoy ya practicado. */
const semana = (dibujo: string, t: typeof ES): DiaDeRacha[] =>
  Array.from(dibujo, (d, i) => {
    const hoy = d.toLowerCase() === 'h';
    const practicado = d === 'p' || d === 'H';
    const dia = t.dias[i] ?? '';
    return {
      practicado,
      hoy,
      rotulo: hoy ? t.rotuloHoy : dia.charAt(0).toUpperCase(),
      descripcion: `${dia}${hoy ? `, ${t.hoy}` : ''}: ${practicado ? t.practicado : t.sinPractica}`,
    };
  });

const meta = {
  title: 'Piezas/Racha semanal',
  component: RachaSemanal,
  args: { titulo: 'Tu racha llegó a 5 días.', texto: 'Hoy podés empezar otra.', dias: semana('ppppp-h', ES) },
} satisfies Meta<typeof RachaSemanal>;
export default meta;
type Historia = StoryObj<typeof meta>;

export const RachaCortada: Historia = {};
export const Vacia: Historia = {
  name: 'Vacía', args: { titulo: 'Todavía no hay una racha.', texto: 'Empieza el día que respondas una pregunta.', dias: semana('------h', ES) } };
export const Salteada: Historia = { args: { titulo: 'Practicaste 4 días esta semana.', texto: 'Hoy podés sumar otro.', dias: semana('pp-p-ph', ES) } };
export const SemanaCompleta: Historia = { args: { titulo: 'Tu racha va por 7 días.', texto: 'Ya practicaste hoy.', dias: semana('ppppppH', ES) } };
export const HoyPracticado: Historia = { args: { titulo: 'Tu racha va por 1 día.', texto: 'Ya practicaste hoy.', dias: semana('pp--H--', ES) } };
export const EnIngles: Historia = {
  name: 'En inglés',
  args: { titulo: 'Your streak reached 5 days.', texto: 'You can start another one today.', dias: semana('ppppp-h', EN) },
  parameters: { idioma: 'en' },
};
