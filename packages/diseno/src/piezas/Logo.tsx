import estilos from './Logo.module.css';
import { LETRAS_DEL_LOGO } from './logo-letras';

export interface LogoProps {
  variante?: 'completo' | 'simbolo';
  /** Nombre para el lector de pantalla. Sin etiqueta es decorativo. */
  etiqueta?: string;
  /** Todo del color del texto que lo rodea, para imprimir o grabar. */
  unColor?: boolean;
}

export function Logo({ variante = 'completo', etiqueta, unColor = false }: LogoProps) {
  const nombre = etiqueta ? { role: 'img', 'aria-label': etiqueta } : { 'aria-hidden': true };
  const comun = { ...nombre, 'data-un-color': unColor || undefined };
  if (variante === 'simbolo') {
    return unColor ? (
      <svg {...comun} className={estilos.simbolo} viewBox="0 0 64 64">
        <circle data-parte="punto" className={estilos.punto} cx="19" cy="10.5" r="7" strokeWidth="7" />
        <path data-parte="i" className={estilos.letras} d="M12.5 25h13v18h-13z" />
        <path data-parte="linea" className={estilos.linea} d="M12.5 46h13l3 3H60v13H27.5l-15-15z" />
      </svg>
    ) : (
      <svg {...comun} className={estilos.simbolo} viewBox="0 0 64 64">
        <path className={estilos.placa} d="M12 0h52v52L52 64H0V12z" />
        <circle data-parte="punto" className={estilos.punto} cx="24" cy="14.5" r="6" strokeWidth="6" />
        <path data-parte="i" className={estilos.letras} d="M18.5 26.5h11V43h-11z" />
        <path data-parte="linea" className={estilos.linea} d="M18.5 45.5h11L32 48H64v11H30.5l-12-12z" />
      </svg>
    );
  }
  return (
    <svg {...comun} className={estilos.completo} viewBox="0 0 316.9 95.5">
      <path data-parte="i" className={estilos.letras} d="M2.5 21h12v45h-12z" />
      <circle data-parte="punto" className={estilos.punto} cx="8.5" cy="9.5" r="6" strokeWidth="5" />
      <path data-parte="letras" className={estilos.letras} d={LETRAS_DEL_LOGO} />
      <path data-parte="linea" className={estilos.linea} d="M2.5 69h12L26 80.5H302.4v10H21L2.5 72z" />
      <circle data-parte="llegada" className={estilos.punto} cx="306.9" cy="85.5" r="7" strokeWidth="5" />
    </svg>
  );
}
