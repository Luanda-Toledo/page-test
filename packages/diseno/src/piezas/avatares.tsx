import type { ReactNode } from 'react';
import estilos from './Avatar.module.css';

type Tinta = 'placa' | 'turquesa' | 'coral' | 'lila' | 'blanco';

const Forma = ({ tinta, d }: { tinta: Tinta; d: string }) => <path className={estilos[tinta]} fill="currentColor" d={d} />;
const Linea = ({ tinta, ancho, d }: { tinta: Tinta; ancho: number; d: string }) => (
  <path className={estilos[tinta]} fill="none" stroke="currentColor" strokeWidth={ancho} d={d} />
);
interface Circulo { x: number; y: number; r: number }
/** El borde es del color de la placa: separa el punto de lo que tiene atrás. */
const Punto = ({ tinta, x, y, r, borde = 0 }: Circulo & { tinta: Tinta; borde?: number }) => (
  <circle className={[estilos.punto, estilos[tinta]].join(' ')} fill="currentColor" strokeWidth={borde} cx={x} cy={y} r={r} />
);
const Ojo = (circulo: Circulo) => <Punto tinta="blanco" borde={3.5} {...circulo} />;

/** Fauna nocturna, sobre una placa de 64 por 64. El orden es el del selector. */
export const DIBUJOS = {
  murcielago: (
    <>
      <Forma tinta="lila" d="M22 11L29 19H35L42 11V25L59 17V41L51 35L45 45L39 40L32 53L25 40L19 45L13 35L5 41V17L22 25z" />
      <Ojo x={25.8} y={29} r={4} />
      <Ojo x={38.2} y={29} r={4} />
    </>
  ),
  medusa: (
    <>
      <Linea tinta="coral" ancho={3.5} d="M13 28V35L17 39L13 43L17 47M51 28V35L55 39L51 43L55 47" />
      <Linea tinta="blanco" ancho={4} d="M26 28V37L31 42L26 47L31 52L28 55M39 28V37L44 42L39 47L44 52L41 55" />
      <Forma tinta="coral" d="M22 6H42L58 22V33L51 28L45 33L38.5 28L32 33L25.5 28L19 33L13 28L6 33V22z" />
      <Ojo x={25} y={19} r={4.2} />
      <Ojo x={39} y={19} r={4.2} />
    </>
  ),
  rana: (
    <>
      <Forma tinta="turquesa" d="M16 24H48L58 33V44L48 54H16L6 44V33z" />
      <Punto tinta="turquesa" x={18} y={20} r={11} />
      <Punto tinta="turquesa" x={46} y={20} r={11} />
      <Ojo x={18} y={19} r={5.5} />
      <Ojo x={46} y={19} r={5.5} />
      <Linea tinta="placa" ancho={4.5} d="M15 37L21 43H43L49 37" />
    </>
  ),
  caracol: (
    <>
      <Linea tinta="turquesa" ancho={9} d="M5 54H44L51 47V28" />
      <Linea tinta="turquesa" ancho={4} d="M50 29L45 17M52 29L56 17" />
      <Punto tinta="blanco" x={45} y={14} r={4} />
      <Punto tinta="blanco" x={56} y={14} r={4} />
      <Forma tinta="lila" d="M17 10H29L39 20V37L29 47H17L7 37V20z" />
      <Linea tinta="placa" ancho={4} d="M8 39H28L32 35V22L27 17H19L14 22V29L17 32H24V25" />
    </>
  ),
  oruga: (
    <>
      <Linea tinta="turquesa" ancho={4} d="M42 20V11M53 20V11" />
      <Punto tinta="turquesa" x={42} y={9.5} r={3.8} />
      <Punto tinta="turquesa" x={53} y={9.5} r={3.8} />
      <Punto tinta="coral" x={12.5} y={50} r={9.5} borde={3} />
      <Punto tinta="coral" x={23} y={38.5} r={9.5} borde={3} />
      <Punto tinta="coral" x={35} y={46} r={9.5} borde={3} />
      <Forma tinta="coral" d="M42 16H53L60 23V34L53 41H42L35 34V23z" />
      <Ojo x={49} y={28} r={5.5} />
    </>
  ),
  'pez-linterna': (
    <>
      <Linea tinta="blanco" ancho={4} d="M29 26V15L36 8H49V15" />
      <Punto tinta="coral" x={49} y={18} r={5.5} />
      <Forma tinta="turquesa" d="M5 27L15 37L27 25H41L51 35L37 43L55 49L46 58H27L15 48L5 58z" />
      <Ojo x={32} y={36} r={5} />
    </>
  ),
  polilla: (
    <>
      <Linea tinta="blanco" ancho={3.5} d="M30 21L22 13V7M34 21L42 13V7" />
      <Forma tinta="coral" d="M31 24L6 15V31L17 42H31z" />
      <Forma tinta="coral" d="M33 24L58 15V31L47 42H33z" />
      <Forma tinta="lila" d="M31 45H16L11 50L18 57H24L31 50z" />
      <Forma tinta="lila" d="M33 45H48L53 50L46 57H40L33 50z" />
      <Linea tinta="blanco" ancho={5} d="M32 19V54" />
      <Ojo x={18} y={30} r={4.5} />
      <Ojo x={46} y={30} r={4.5} />
    </>
  ),
  salamandra: (
    <>
      <Linea tinta="coral" ancho={4.5} d="M36 27H24L17 20M42 30H50L56 36M27 40H17L11 46M33 40H42L48 46" />
      <Linea tinta="coral" ancho={9} d="M40 18V26L30 36V43L36 49" />
      <Forma tinta="coral" d="M27 47L34 41L42 49H49L54 54V57H38z" />
      <Forma tinta="coral" d="M34 5H47L53 11V19L46 26H35L28 19V11z" />
      <Ojo x={35} y={14} r={3.6} />
      <Ojo x={46} y={14} r={3.6} />
    </>
  ),
  mantarraya: (
    <>
      <Linea tinta="blanco" ancho={4} d="M34 34L51 51H60" />
      <Forma tinta="turquesa" d="M10 17L17 10H30L58 5L44 21L40 34L34 40L21 44L5 58L10 30z" />
      <Ojo x={27} y={17} r={3.6} />
      <Ojo x={17} y={27} r={3.6} />
    </>
  ),
  'caballito-de-mar': (
    <>
      <Forma tinta="coral" d="M49 22L59 27V38L49 36z" />
      <Linea tinta="turquesa" ancho={6} d="M39 42V50L33 56H27L22 51V47H28" />
      <Linea tinta="turquesa" ancho={6} d="M32 17L19 30" />
      <Linea tinta="turquesa" ancho={4} d="M14 27L22 35" />
      <Forma tinta="turquesa" d="M29 9L34 12L38 5L42 11L48 9V14L52 19V36L44 45H36L30 39V33L35 28L29 22z" />
      <Linea tinta="placa" ancho={2.5} d="M53 27H44M53 33H42M50 39H40" />
      <Ojo x={38.5} y={18} r={4.2} />
    </>
  ),
  armadillo: (
    <>
      <Linea tinta="coral" ancho={7} d="M15 44V55M36 44V55" />
      <Linea tinta="coral" ancho={4} d="M11 42L7 46V55" />
      <Forma tinta="coral" d="M44 33V21H50L54 28L61 39V47H44z" />
      <Forma tinta="lila" d="M7 47V33L21 17H34L46 29V47z" />
      <Linea tinta="placa" ancho={3.5} d="M18.5 16V48M27.5 16V48M36.5 16V48" />
      <Ojo x={51.5} y={37} r={4} />
    </>
  ),
  mapache: (
    <>
      <Linea tinta="lila" ancho={10} d="M40 53H50L55 48V12" />
      <Linea tinta="placa" ancho={4.5} d="M48 20H62M48 29H62M48 38H62" />
      <Forma tinta="lila" d="M7 19H15L20 24H30L35 19H43V31L47 37V44L38 54H12L3 44V37L7 31z" />
      <Forma tinta="placa" d="M4 36L17 32H33L46 36V43L36 46L25 40L14 46L4 43z" />
      <Punto tinta="blanco" x={16.5} y={38.5} r={3.6} />
      <Punto tinta="blanco" x={33.5} y={38.5} r={3.6} />
      <Forma tinta="blanco" d="M19 47L25 43L31 47V54H19z" />
      <Forma tinta="placa" d="M22 46H28L25 50z" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IdDeAvatar = keyof typeof DIBUJOS;
export const AVATARES = Object.keys(DIBUJOS) as IdDeAvatar[];
