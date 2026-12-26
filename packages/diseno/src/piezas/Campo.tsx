import type { ReactNode } from 'react';

/** Fondo azul de la marca. Lo que va adentro toma el foco y el logo que se ven sobre ese color. */
export function Campo({ children }: { children: ReactNode }) {
  return <div className="campo">{children}</div>;
}
