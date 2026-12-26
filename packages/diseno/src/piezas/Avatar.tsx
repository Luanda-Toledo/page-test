import estilos from './Avatar.module.css';
import { DIBUJOS, type IdDeAvatar } from './avatares';

export interface AvatarProps {
  id: IdDeAvatar;
  /** Lado, en píxeles. */
  tamano?: 24 | 32 | 48 | 64 | 128;
  /** Para el lector de pantalla, si va solo. Sin nombre es decorativo: al lado tiene que estar escrito de quién es. */
  nombre?: string;
}

const POR_DEFECTO: IdDeAvatar = 'murcielago';

/** El id llega del servidor: puede ser uno que esta versión todavía no conoce, o ni siquiera un texto. */
const conocido = (id: unknown) => (typeof id === 'string' && Object.hasOwn(DIBUJOS, id) ? (id as IdDeAvatar) : POR_DEFECTO);

export function Avatar({ id, tamano = 48, nombre }: AvatarProps) {
  const dibujo = conocido(id);
  const lectura = nombre ? { role: 'img', 'aria-label': nombre } : { 'aria-hidden': true };
  return (
    <svg {...lectura} className={estilos.avatar} data-avatar={dibujo} viewBox="0 0 64 64" width={tamano} height={tamano}>
      <path data-parte="placa" className={estilos.fondo} strokeWidth="2" d="M12 1H63V52L52 63H1V12z" />
      <g data-parte="figura">{DIBUJOS[dibujo]}</g>
    </svg>
  );
}
