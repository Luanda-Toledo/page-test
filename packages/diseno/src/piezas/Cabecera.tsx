import estilos from './Cabecera.module.css';
import { Logo } from './Logo';

export interface CabeceraProps {
  inicio: { href: string; etiqueta: string };
  /** Nombre del menú para el lector de pantalla. */
  menu: string;
  enlaces: { texto: string; href: string; actual?: boolean }[];
}

export function Cabecera({ inicio, menu, enlaces }: CabeceraProps) {
  return (
    <header className={`campo a-lo-ancho ${estilos.cabecera}`}>
      <a className={estilos.inicio} href={inicio.href} aria-label={inicio.etiqueta}>
        <Logo />
      </a>
      <nav aria-label={menu}>
        <ul className={estilos.enlaces}>
          {enlaces.map(({ texto, href, actual }) => (
            <li key={href}>
              <a className={estilos.enlace} href={href} aria-current={actual ? 'page' : undefined}>{texto}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
