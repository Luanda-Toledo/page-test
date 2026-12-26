import { useId, type ReactNode, type Ref } from 'react';
import estilos from './CartelDeResultado.module.css';

export interface CartelDeResultadoProps {
  /** El veredicto, dicho con palabras. */
  titulo: string;
  /** El motivo y, si hace falta, un ejemplo. */
  children: ReactNode;
  /** Para llevar el foco al veredicto al corregir: `ref.current?.focus()`. */
  refTitulo?: Ref<HTMLHeadingElement>;
}

export function CartelDeResultado({ titulo, children, refTitulo }: CartelDeResultadoProps) {
  const id = useId();
  return (
    <section className={`recorte ${estilos.cartel}`} aria-labelledby={id}>
      <h2 ref={refTitulo} id={id} tabIndex={-1} className={estilos.titulo}>{titulo}</h2>
      {children}
    </section>
  );
}
