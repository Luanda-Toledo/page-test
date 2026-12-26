import { useId } from 'react';
import estilos from './OpcionesDeRespuesta.module.css';
import { SignoDeResultado } from './signos';

/** El resultado viene de afuera y siempre con su texto: la pieza no sabe cuál es la correcta. */
type Resultado = { estado?: undefined; rotulo?: undefined } | { estado: 'correcta' | 'incorrecta'; rotulo: string };
export type Opcion = { id: string; letra: string; texto: string } & Resultado;

/** El grupo necesita un nombre: una leyenda propia o el id del título que ya está en la pantalla. */
type Nombre = { leyenda: string; idDelTitulo?: undefined } | { idDelTitulo: string; leyenda?: undefined };

export type OpcionesDeRespuestaProps = Nombre & {
  opciones: Opcion[];
  /** El id de la opción elegida, o `null` si no se respondió. */
  elegida: string | null;
  onElegir?: (id: string) => void;
  deshabilitadas?: boolean;
};

export function OpcionesDeRespuesta({ leyenda, idDelTitulo, opciones, elegida, onElegir, deshabilitadas = false }: OpcionesDeRespuestaProps) {
  const grupo = useId();
  return (
    <fieldset className={estilos.opciones} aria-labelledby={idDelTitulo} disabled={deshabilitadas}>
      {leyenda && <legend className={estilos.leyenda}>{leyenda}</legend>}
      {opciones.map(({ id, letra, texto, estado, rotulo }) => (
        <label key={id} className={estilos.opcion} data-estado={estado}>
          {estado === 'incorrecta' && (
            // Sale de la línea, pasa por la opción elegida y vuelve. Va en su renglón: sirve para cualquier combinación.
            <svg data-parte="desvio" className={estilos.desvio} viewBox="0 0 34 92" aria-hidden="true">
              <path d="M0 0l34 34v24l-34 34" fill="none" stroke="currentColor" strokeWidth="7" strokeDasharray="9 6" />
            </svg>
          )}
          <span className={estilos.lugar}>
            <input
              className={estilos.parada}
              type="radio"
              name={grupo}
              value={id}
              checked={id === elegida}
              onChange={() => onElegir?.(id)}
            />
            {estado && <SignoDeResultado resultado={estado} className={estilos.signo} />}
          </span>
          <span className={estilos.letra}>{letra}</span>{' '}
          <span className={estilos.texto}>
            {texto}
            {estado && <>{' '}<span className={estilos.rotulo}>{rotulo}</span></>}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
