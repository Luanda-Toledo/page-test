import estilos from './ParadasDelCuestionario.module.css';
import { SignoDeResultado } from './signos';

export type EstadoDeParada = 'pendiente' | 'correcta' | 'incorrecta';

export interface ParadasDelCuestionarioProps {
  tema: string;
  /** Por ejemplo, "Pregunta 2 de 18". */
  posicion: string;
  /** Lo que muestran las paradas, dicho con palabras para el lector de pantalla. */
  descripcion: string;
  paradas: EstadoDeParada[];
  /** Posición de la pregunta que se está mirando, desde 0. */
  actual: number;
}

export function ParadasDelCuestionario({ tema, posicion, descripcion, paradas, actual }: ParadasDelCuestionarioProps) {
  return (
    <div className={`campo a-lo-ancho ${estilos.tablero}`}>
      <p className={estilos.donde}>
        <b>{tema}</b> <span>{posicion}</span>
      </p>
      <div className={estilos.paradas} role="img" aria-label={descripcion}>
        {paradas.map((estado, i) => (
          <span key={i} className={estilos.lugar} data-estado={estado} data-actual={i === actual || undefined}>
            <span className={estilos.parada}>{estado !== 'pendiente' && <SignoDeResultado resultado={estado} />}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
