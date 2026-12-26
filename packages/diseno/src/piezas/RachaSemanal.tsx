import { useId } from 'react';
import estilos from './RachaSemanal.module.css';

export interface DiaDeRacha {
  /** Lo que se ve debajo del día: la inicial o "Hoy". */
  rotulo: string;
  /** El día completo y lo que pasó, para el lector de pantalla. Por ejemplo, "lunes: practicaste". */
  descripcion: string;
  practicado: boolean;
  hoy?: boolean;
}

export interface RachaSemanalProps {
  titulo: string;
  texto: string;
  dias: DiaDeRacha[];
}

export function RachaSemanal({ titulo, texto, dias }: RachaSemanalProps) {
  const id = useId();
  return (
    <section className={`a-lo-ancho ${estilos.racha}`} aria-labelledby={id}>
      <h2 id={id} className={estilos.titulo}>{titulo}</h2>
      <p>{texto}</p>
      <ol className={estilos.dias}>
        {dias.map(({ rotulo, descripcion, practicado, hoy = false }) => (
          <li key={descripcion} className={estilos.dia} data-practicado={practicado || undefined} data-hoy={hoy || undefined} aria-current={hoy ? 'date' : undefined}>
            <svg className={estilos.parada} viewBox="0 0 26 26" aria-hidden="true">
              <circle cx="13" cy="13" r={hoy || practicado ? 13 : 8} />
              {practicado && <path data-parte="tilde" d="M7 13l4 4.5 8-9" />}
            </svg>
            <span className={estilos.rotulo} aria-hidden="true">{rotulo}</span>
            <span className="solo-lector">{descripcion}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
