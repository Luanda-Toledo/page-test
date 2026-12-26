import estilos from './BloqueDeCodigo.module.css';

export interface BloqueDeCodigoProps {
  codigo: string;
  /** Nombre del bloque para el lector de pantalla. */
  etiqueta: string;
  leyenda?: string;
}

export function BloqueDeCodigo({ codigo, etiqueta, leyenda }: BloqueDeCodigoProps) {
  return (
    <figure className={estilos.bloque}>
      {/* Recibe el foco para poder recorrer con las flechas un renglón que no entra. */}
      <pre className={estilos.codigo} role="group" aria-label={etiqueta} tabIndex={0}>
        <code>{codigo}</code>
      </pre>
      {leyenda && <figcaption className={estilos.leyenda}>{leyenda}</figcaption>}
    </figure>
  );
}
