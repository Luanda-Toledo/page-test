import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import estilos from './Boton.module.css';

interface Comun {
  children: ReactNode;
  flecha?: 'derecha' | 'abajo';
}
type ComoEnlace = Comun & { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'className'>;
type ComoBoton = Comun & { href?: undefined } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'>;
export type BotonProps = ComoEnlace | ComoBoton;

const FLECHAS = { derecha: 'M1 11h18M11 3l8 8-8 8', abajo: 'M11 1v18M3 11l8 8 8-8' };
const CLASES = `recorte ${estilos.boton}`;

/** La acción principal. Con `href` es un enlace; sin `href`, un botón. */
export function Boton({ children, flecha, ...resto }: BotonProps) {
  const contenido = (
    <>
      {children}
      {flecha && (
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true">
          <path d={FLECHAS[flecha]} />
        </svg>
      )}
    </>
  );
  // El recorte de las esquinas también corta el contorno de foco: por eso lo lleva el marco.
  return (
    <span className={estilos.marco}>
      {resto.href === undefined ? (
        <button type="button" {...resto} className={CLASES}>{contenido}</button>
      ) : (
        <a {...resto} className={CLASES}>{contenido}</a>
      )}
    </span>
  );
}
