import { useId } from 'react';
import estilos from './Logro.module.css';
import { SignoDeTema, type Tema } from './signos';

export interface LogroProps {
  tema: Tema;
  titulo: string;
  /** El resultado dicho con palabras: las marcas son solo un dibujo. */
  texto: string;
  /** Cómo salió cada pregunta, en orden. */
  marcas: ('correcta' | 'incorrecta')[];
}

const PASO = 25;
/** Marcas por renglón. Las que no entran siguen abajo: así miden lo mismo con 10 preguntas que con 33. */
const POR_FILA = 11;
const ALTO_DE_FILA = 28;
const LLEGADA = 284;

export function Logro({ tema, titulo, texto, marcas }: LogroProps) {
  const id = useId();
  const filas = Math.max(1, Math.ceil(marcas.length / POR_FILA));
  const y = (fila: number) => 30 + fila * ALTO_DE_FILA;
  const ultima = y(filas - 1);
  return (
    <section className={`campo a-lo-ancho ${estilos.logro}`} aria-labelledby={id}>
      <svg className={estilos.dibujo} viewBox={`0 0 ${LLEGADA + 34} ${ultima + 30}`} aria-hidden="true">
        {Array.from({ length: filas }, (_, fila) => (
          <path key={fila} className={estilos.linea} d={`M0 ${y(fila)}H${LLEGADA + (fila === filas - 1 ? 12 : -10)}`} strokeWidth="8" />
        ))}
        {marcas.map((marca, i) => (
          <circle
            key={i}
            data-marca={marca}
            cx={12 + (i % POR_FILA) * PASO}
            cy={y(Math.floor(i / POR_FILA))}
            r={marca === 'correcta' ? 8 : 6.5}
            strokeWidth="3"
          />
        ))}
        <path data-parte="distintivo" className={estilos.placa} d={`M${LLEGADA} ${ultima - 26}h34v42l-10 10h-34V${ultima - 16}z`} />
        <g className={estilos.signo}>
          <SignoDeTema tema={tema} x={LLEGADA} y={ultima - 12} width={24} height={24} />
        </g>
      </svg>
      <h2 id={id} className={estilos.titulo}>{titulo}</h2>
      <p className={estilos.texto}>{texto}</p>
    </section>
  );
}
