import type { ReactNode } from 'react';

const parada = (x: number, y: number) => <circle cx={x} cy={y} r="2.6" fill="currentColor" stroke="none" />;

/** Un signo por tema, con tramos rectos, esquinas a 45 grados y paradas. */
const SIGNOS = {
  java: <><path d="M12 5v5l-7 7v3M12 10l7 7v3" />{parada(12, 4)}{parada(5, 20)}{parada(19, 20)}</>,
  internet: <><path d="M4 12l8-8 8 8-8 8zM4 12h16" />{parada(4, 12)}{parada(20, 12)}{parada(12, 4)}{parada(12, 20)}</>,
  programacion: <><path d="M3 5h5l8 14h5" />{parada(3, 5)}{parada(21, 19)}</>,
  javascript: <><path d="M3 17h6l6-6V5" /><path d="M15 11l6 6" strokeDasharray="3 3" />{parada(15, 4)}{parada(3, 17)}</>,
  pagina: <path d="M6 3h15v15l-3 3H3V6zM3 10h18" />,
  css: <path d="M12 2l9 5-9 5-9-5zM3 12l9 5 9-5M3 17l9 5 9-5" />,
  html: <><path d="M8 2.5h8l5.5 5.5v8L16 21.5H8L2.5 16V8z" /><path d="M9 9h6v6H9z" fill="currentColor" stroke="none" /></>,
  software: <path d="M3 7l4-4h14v10l-4 4H3zM8 21h13" />,
  hardware: <path d="M8 5h11v11l-3 3H5V8zM9 1v4M15 1v4M9 19v4M15 19v4" />,
} satisfies Record<string, ReactNode>;

export type Tema = keyof typeof SIGNOS;
export const TEMAS = Object.keys(SIGNOS) as Tema[];

/** Decorativo: el nombre del tema siempre va escrito al lado. Toma el color del texto. */
export function SignoDeTema({ tema, ...medidas }: { tema: Tema; x?: number; y?: number; width?: number; height?: number }) {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true" {...medidas}>
      {SIGNOS[tema]}
    </svg>
  );
}

const MARCAS = { correcta: 'M6 12.5l4 4 8-9', incorrecta: 'M7 7l10 10M17 7L7 17' };

/** Tilde o cruz, para que acierto y error no dependan del color. */
export function SignoDeResultado({ resultado, className }: { resultado: keyof typeof MARCAS; className?: string | undefined }) {
  return (
    <svg className={className} data-parte="signo" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true">
      <path d={MARCAS[resultado]} />
    </svg>
  );
}
