export type Modo = 'claro' | 'oscuro';
export interface Par {
  frente: string;
  fondo: string;
  minimo: number;
  uso: string;
}
export interface Valores {
  /** `forzado` son los colores del sistema que se usan con el contraste alto de Windows. */
  color: Record<Modo | 'forzado', Record<string, string>>;
  pares: Par[];
  [grupo: string]: unknown;
}
export interface Medicion extends Par {
  modo: Modo;
  razon: number;
  llega: boolean;
}

export const MODOS: readonly Modo[] = ['claro', 'oscuro'];

function luminancia(color: string): number {
  if (!/^#[0-9a-f]{6}$/i.test(color)) throw new Error(`Color inválido: ${color}. Tiene que ser #RRGGBB.`);
  const canal = (desde: number) => {
    const v = parseInt(color.slice(desde, desde + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(1) + 0.7152 * canal(3) + 0.0722 * canal(5);
}

/** Contraste entre dos colores según WCAG 2.2, de 1 a 21. */
export function contraste(a: string, b: string): number {
  const [la, lb] = [luminancia(a), luminancia(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Mide todos los pares declarados, en claro y en oscuro. */
export function medir(valores: Valores): Medicion[] {
  return valores.pares.flatMap((par) =>
    MODOS.map((modo) => {
      const color = (nombre: string) => {
        const valor = valores.color[modo][nombre];
        if (!valor) throw new Error(`El par "${par.uso}" usa el color "${nombre}", que no existe en ${modo}.`);
        return valor;
      };
      const razon = contraste(color(par.frente), color(par.fondo));
      return { ...par, modo, razon, llega: razon >= par.minimo };
    }),
  );
}
