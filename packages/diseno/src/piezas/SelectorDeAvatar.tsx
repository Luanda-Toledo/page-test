import { useId } from 'react';
import { Avatar } from './Avatar';
import { AVATARES, type IdDeAvatar } from './avatares';
import estilos from './SelectorDeAvatar.module.css';
import { SignoDeResultado } from './signos';

export interface SelectorDeAvatarProps {
  leyenda: string;
  /** El nombre de cada avatar, en el idioma de la pantalla. */
  nombres: Record<IdDeAvatar, string>;
  /** El id del avatar elegido, o `null` si todavía no eligió. */
  elegido: IdDeAvatar | null;
  onElegir?: (id: IdDeAvatar) => void;
  deshabilitado?: boolean;
}

export function SelectorDeAvatar({ leyenda, nombres, elegido, onElegir, deshabilitado = false }: SelectorDeAvatarProps) {
  const grupo = useId();
  return (
    <fieldset className={estilos.selector} disabled={deshabilitado}>
      <legend className={estilos.leyenda}>{leyenda}</legend>
      <div className={estilos.fichas}>
        {AVATARES.map((id) => (
          <label key={id} className={estilos.ficha}>
            <input className={estilos.radio} type="radio" name={grupo} value={id} checked={id === elegido} onChange={() => onElegir?.(id)} />
            <Avatar id={id} tamano={64} />
            <span>{nombres[id]}</span>
            {id === elegido && <span className={estilos.tilde}><SignoDeResultado resultado="correcta" /></span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
