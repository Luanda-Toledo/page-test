# Diseño de Infotest

Los colores, las letras, los espacios y las piezas en React que va a usar el sitio, con un catálogo para verlas. La identidad se llama **Recorrido**: líneas gruesas, esquinas a 45 grados y paradas.

No se publica en npm. Todavía no lo usa ninguna aplicación.

## Ver el catálogo

Hace falta Node 24, o 26 en adelante; la 25 no, porque Vitest no la admite. Está probado con 26.15.1. Desde esta carpeta:

```bash
npm ci
npm run catalogo
```

Abrí http://localhost:6006. El tema se cambia con el botón de la barra de arriba que empieza con "Tema": claro, oscuro o el del sistema. Cada pieza con texto tiene un ejemplo en inglés.

## Controles

| Comando | Qué controla |
|---|---|
| `npm run comprobar` | Todo lo que sigue, en orden |
| `npm run valores:comprobar` | Que el CSS generado esté al día y que cada par de colores llegue al contraste mínimo |
| `npm run tipos` | Los tipos |
| `npm run lint` | Errores comunes, con ESLint |
| `npm run pruebas` | Comportamiento, teclado y lectura de cada pieza. Mide en la pantalla que los signos, el foco y los estados se vean, a 800 y a 360 px, también con los colores forzados de Windows. Falla si la cobertura baja de 80 % |
| `npm run pruebas:catalogo` | Cada ejemplo con axe, en claro y en oscuro. También, en claro, que entre en 360, 768 y 1280 px, y en 360 con la letra al 200 %, sin textos pisados, y que lo que se toca mida 44 px o más. En todos los casos mide en la pantalla que cada letra se vea y el contraste de cada texto. Quedan afuera los textos para lectores de pantalla (`.solo-lector`), el enlace de saltar mientras está escondido y lo que se alcanza desplazando una caja |
| `npm run catalogo:construir` | Que el catálogo se pueda construir |

axe solo no alcanza: saltea los textos deshabilitados, como los de una respuesta corregida, y deja sin resolver los que no sabe medir. Por eso el contraste se mide además en la pantalla. Un lector de pantalla real no está cubierto: hay que probarlo a mano.

Las pruebas usan el Google Chrome instalado en la máquina, sin abrir ventanas. `npm audit` se corre aparte, porque consulta internet.

## Usar una pieza

```tsx
import '@infotest/diseno/estilos.css'; // una sola vez, al arrancar
import { Boton } from '@infotest/diseno';

<Boton href="/siguiente" flecha="derecha">Siguiente pregunta</Boton>
```

El paquete se entrega como TypeScript y CSS Modules: lo compila la aplicación que lo use, con Vite. Está probado con una aplicación mínima; su `tsconfig.json` necesita los tipos `vite/client`.

- **Tema:** sigue al sistema. Para elegirlo a mano, `data-tema="claro"` o `data-tema="oscuro"` en `<html>`.
- **Textos:** las piezas no traen ninguno. Llegan por propiedades, ya en el idioma que corresponde.
- **Corrección:** `OpcionesDeRespuesta` no sabe cuál es la correcta. Recibe el estado de cada opción y su texto.
- **Foco al corregir:** al deshabilitar las opciones, el foco se pierde. La pantalla lo tiene que llevar al veredicto con `refTitulo` de `CartelDeResultado`: `ref.current?.focus()`.
- **Avance:** en `BandaDeProgreso` la línea es aproximada en las puntas, para que una sola respuesta se note y una que falta no parezca completo. El dato exacto va en `texto`.
- **Campo:** `LineaDeTema` va dentro de `Campo`, el fondo azul. `Cabecera`, `ParadasDelCuestionario` y `Logro` ya lo traen.
- **Avatares:** son una colección fija. `Avatar` recibe un `id` y no acepta una dirección ni una imagen: no hay forma de subir una foto. Si el `id` no está en la colección, muestra el murciélago. Con el nombre de la persona escrito al lado va sin `nombre`; si va solo, con `nombre`. Para elegir uno está `SelectorDeAvatar`.
- **Clases globales:** `estilos.css` también trae `campo`, `a-lo-ancho` (todo el ancho, con el contenido centrado y margen a los costados), `recorte` (dos esquinas cortadas) y `solo-lector` (se lee y no se ve).

## Agregar o cambiar un valor

1. Editá `valores/valores.json`. Ahí va lo que comparten las piezas: colores, letras, tamaños, interlíneas, espacios, bordes, radios, duraciones y la medida táctil. Un color va en `claro`, en `oscuro` y en `forzado`, que es el color del sistema que lo reemplaza con el contraste alto de Windows.
2. Si es un color, declará en `pares` sobre qué fondo se usa y su mínimo: 4,5 para texto y 3 para bordes, signos y foco.
3. Corré `npm run valores`. Genera `src/estilos/valores.css`, que no se edita a mano.

Cada valor queda como `--grupo-nombre`, por ejemplo `--espacio-4` o `--color-enlace`. Una prueba falla si una hoja de estilo o un `style` en línea escribe directo un color, una letra (familia, tamaño, peso o interlínea), un espacio, un borde, un radio o una duración, o si una animación no termina.

No salen de ahí:

- La geometría de un dibujo, como el ancho de una parada o del desvío. Vive en su pieza.
- El ancho de 700 px donde cambia el diseño. Está en cada hoja, porque CSS no admite variables en ese lugar.
- Los colores de `logo/favicon-16.svg`. Una prueba los compara con la paleta.

## Agregar una pieza

En `src/piezas/`, con el mismo nombre:

1. `Pieza.test.tsx`, primero: qué hace, cómo se usa con teclado y qué lee un lector de pantalla.
2. `Pieza.tsx` y `Pieza.module.css`.
3. `Pieza.stories.tsx`, con todos sus estados, un texto largo y un ejemplo en inglés. Si tiene un signo o recibe el foco, sumala a `visible.test.tsx`.
4. Exportala en `src/index.ts`.

## Sumar un avatar

1. Dibujalo en `src/piezas/avatares.tsx`, sobre una placa de 64 por 64 que ya está puesta, con `Forma`, `Linea`, `Punto` y `Ojo`. Va con líneas gruesas, esquinas a 45 grados y las tintas de la lista. La clave es su `id`: una vez publicada no se cambia, porque queda guardada en las cuentas.
2. Poné su nombre en `src/catalogo/textos.ts`, en español y en inglés. Los tipos avisan si falta.
3. Actualizá la cantidad en `Avatar.test.tsx`, que dice doce. Las demás pruebas toman la lista sola.
4. Corré `npm run pruebas`. Falla si no se ve a 24 px o si, sin color, se confunde con otro.
5. Miralo en el catálogo, en "Avatar / Tamaños", y revisá que no se parezca a la mascota de otra marca.

El orden del dibujo es el del selector: sumalo al final. Con más de doce, revisá cómo queda el último renglón.

`sin-archivos.test.tsx` lee el código de todas las piezas y falla si alguna pide un archivo o carga una imagen de las formas más comunes. Es una alarma para un descuido, no una garantía: se puede esquivar, así que quien revisa lo tiene que mirar igual.

## Letras

Overpass y Overpass Mono, con licencia [SIL Open Font License 1.1](https://openfontlicense.org/). Vienen de [Fontsource](https://fontsource.org/) y se sirven con el sitio, sin pedirlas a Google.

[Volver a packages](../README.md)
