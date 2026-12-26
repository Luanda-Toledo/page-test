import { useId, type ReactNode } from 'react';
import estilos from './BandaDeProgreso.module.css';

export interface BandaDeProgresoProps {
  titulo: string;
  nota?: string;
  hechas: number;
  total: number;
  /** El avance dicho con palabras: la línea es solo un dibujo. */
  texto: ReactNode;
  /** La acción para seguir. */
  children?: ReactNode;
}

export function BandaDeProgreso({ titulo, nota, hechas, total, texto, children }: BandaDeProgresoProps) {
  const id = useId();
  const parte = total > 0 ? Math.min(hechas / total, 1) : 0;
  const largo = `${parte * 100}%`;
  // Empezado nunca se ve como vacío, ni casi terminado como completo: la parada se separa de las dos puntas.
  const separado = `clamp(var(--separacion), ${largo}, calc(100% - var(--separacion)))`;
  return (
    <section className={`a-lo-ancho ${estilos.banda}`} aria-labelledby={id}>
      <h2 id={id} className={estilos.titulo}>{titulo}</h2>
      {nota && <p className={estilos.nota}>{nota}</p>}
      <div className={estilos.trayecto}>
        <div>
          <div data-parte="riel" className={estilos.riel} data-completo={parte === 1 || undefined} aria-hidden="true">
            <div data-parte="hecho" className={estilos.hecho} style={{ width: parte > 0 && parte < 1 ? separado : largo }} />
          </div>
          <p className={estilos.texto}>{texto}</p>
        </div>
        {children}
      </div>
    </section>
  );
}
