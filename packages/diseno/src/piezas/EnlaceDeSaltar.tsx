import type { ReactNode } from 'react';
import estilos from './EnlaceDeSaltar.module.css';

export interface EnlaceDeSaltarProps {
  /** El id del contenido, con `#`. Ese elemento necesita `tabIndex={-1}` para recibir el foco. */
  href: `#${string}`;
  children: ReactNode;
}

/** Va primero en la página: con el teclado permite saltear el menú. */
export function EnlaceDeSaltar({ href, children }: EnlaceDeSaltarProps) {
  return <a data-parte="saltar" className={estilos.saltar} href={href}>{children}</a>;
}
