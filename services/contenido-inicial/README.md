# contenido-inicial

Las 164 preguntas de los 9 cuestionarios y los 71 enlaces para estudiar del [sitio original](../../legacy/README.md), pasados a datos, con [algunas correcciones](#qué-se-corrigió). Está planeado que el backend nuevo los cargue; hoy ningún programa los usa.

Están en `services/` porque incluyen las respuestas correctas, que en el sitio nuevo no tienen que llegar al navegador.

## Formato

Archivos JSON en UTF-8. Hay uno por cuestionario, con una lista de preguntas:

| Campo | Qué es |
|---|---|
| `id` | Identificador fijo: el nombre del archivo y el número, por ejemplo `css-01`. No se cambia ni se reutiliza |
| `numero` | El número de la pregunta en el cuestionario |
| `enunciado` | El texto de la pregunta |
| `opciones` | La `letra` y el `texto` de cada opción |
| `correcta` | La letra de la opción correcta |

[`material-de-estudio.json`](material-de-estudio.json) es una lista de enlaces con `tema`, `tipo`, `titulo`, `enlace` y `fuente`, como aparecen en las tablas del sitio.

## De dónde salió

De las páginas de [`legacy/`](../../legacy/src/main/webapp/WEB-INF/paginas/):

- **Preguntas y opciones:** `preguntas/`.
- **Respuesta correcta:** la que puntúa la función `corregir` de cada cuestionario, comparada con la página de `respuestas/`. Las excepciones están en [Qué se corrigió](#qué-se-corrigió).
- **Material:** `elemUsuario/contPrinInicio.jsp`.

El texto se copió tal cual, con sus errores de escritura, salvo en cuatro preguntas: Hardware 2, Internet 30, Java 18 y Programación 23. El cambio está en [Qué se corrigió](#qué-se-corrigió). En las demás solo se sacaron el número y la letra del principio y los espacios repetidos.

Las fallas del sitio están explicadas en sus [flujos](../../docs/sitio-original/flujos.md#4-cuestionarios). Acá se dice qué quedó en los datos.

## Qué se corrigió

- **Programación 2:** la única correcta es la b, "Sentencias de control". El sitio original también contaba la a como acierto.
- **HTML 5:** la correcta es la c, "GET, POST". El sitio original daba por buena la d, que suma PUT, PATCH y DELETE, pero el atributo `method` de un formulario no los admite.
- **HTML 6:** la correcta es la a, "Insertar imagenes, texto, tablas, y fondos". El cuestionario original daba por buena la d, "Respuestas a y b", pero la b dice que en el body se pueden generar "solo" formularios, enlaces y videos, y eso es falso. La página de respuestas ya mostraba la a.
- **Internet 25:** la correcta es la b, "Falso". El sitio original daba por verdadero que Gopher es anterior a la aparición de Internet, pero es de 1991 y funciona sobre Internet, que ya existía ([RFC 1436](https://www.rfc-editor.org/rfc/rfc1436)).
- **Internet 30:** el enunciado decía "URML" y hablaba de "diseno de servidores web". El lenguaje es VRML y describe mundos virtuales en 3D. Sigue siendo verdadera.
- **Java 18:** la correcta es la d, "Pueden mezclar metodos abstractos y no abstractos". El sitio original daba por buena la b, "No pueden implementar interfaces", que es falsa. La c decía "Pueden heredar de clases no abstractas", que también es cierta: se cambió por una falsa para que haya una sola correcta.
- **Programación 23:** preguntaba "¿Caracteristicas de los paradigmas?", pero las opciones describían la programación lineal, un método matemático, y la correcta era "Todas las anteriores". Se reescribieron el enunciado y las cuatro opciones. La correcta es la a.
- **Hardware 2:** preguntaba según qué componente se clasifican las placas base y daba por buena "Memoria". No se encontró una fuente que lo respalde. Ahora pregunta qué componente va en el socket, y la correcta es la c, "Procesador".
- **Programación 21:** la última opción dice "c)", igual que la anterior. Acá es la d, el valor que ya tenía en el código.
- **Internet 29 y 30:** son dos preguntas separadas.

## Diferencias que quedan

- **Java 20 y 32:** el enunciado no coincide con el de la página de respuestas. Se guardó el del cuestionario.
- **Java 20:** las letras son a, b, c y e. No hay d.
- **Software 4 y 5:** el orden no coincide con el de la página de respuestas. Se guardó el del cuestionario.
- **Explicaciones:** la página de respuestas explica por qué son falsas algunas afirmaciones. Ese texto no está en estos datos.
- **Enlaces:** se guardaron todos, también los que ya no funcionan.

## Comprobar los datos

Con Node, sin instalar nada más (probado con la versión 26). Desde esta carpeta:

```powershell
node comprobar.mjs
```

Revisa las cantidades, que cada pregunta tenga una sola correcta entre sus opciones, los identificadores, las letras, la forma de los enlaces y que no haya caracteres rotos. No revisa si los enlaces funcionan ni si la respuesta es la acertada.

Tampoco avisa si alguien cambia la respuesta correcta por otra opción válida, modifica un texto o un enlace, o quita una opción incorrecta. Esos cambios hay que mirarlos en el PR.

Sirve cada vez que se edita un archivo a mano. Si se agregan o quitan preguntas o enlaces, hay que cambiar las cantidades al principio de [`comprobar.mjs`](comprobar.mjs).

[Volver a services](../README.md)
