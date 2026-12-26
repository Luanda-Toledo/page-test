import estilos from './LineaDeTema.module.css';
import { SignoDeTema, type Tema } from './signos';

export interface LineaDeTemaProps {
  href: string;
  tema: Tema;
  nombre: string;
  /** Por ejemplo, "18 preguntas". */
  cantidad: string;
  /** El avance dicho con palabras. Por ejemplo, "2 de 18, 1 correcta". */
  avance: string;
  estado: 'sin-empezar' | 'en-curso' | 'completo';
}

/** Un cuestionario de la lista, con su parada. Va dentro de `Campo`. */
export function LineaDeTema({ href, tema, nombre, cantidad, avance, estado }: LineaDeTemaProps) {
  return (
    <a className={estilos.linea} href={href}>
      <svg data-parte="parada" data-estado={estado} className={estilos.parada} viewBox="0 0 44 30" aria-hidden="true">
        <path d="M0 15h16" stroke="currentColor" strokeWidth="8" />
        <circle className={estilos.borde} cx="28" cy="15" r="11" stroke="currentColor" strokeWidth="5" />
        {estado === 'en-curso' && <circle data-parte="signo" cx="28" cy="15" r="4.6" fill="currentColor" />}
        {estado === 'completo' && <path data-parte="signo" className={estilos.tilde} d="M22 15l4 4.5 8-9" fill="none" strokeWidth="3" />}
      </svg>
      <SignoDeTema tema={tema} />
      <strong className={estilos.nombre}>{nombre}</strong>{' '}
      <span className={estilos.datos}>
        <b>{cantidad}</b>{' '}
        <span>{avance}</span>
      </span>
    </a>
  );
}
