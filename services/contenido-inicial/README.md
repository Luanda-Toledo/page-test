# contenido-inicial

Las 164 preguntas de los 9 cuestionarios y los 71 enlaces para estudiar del [sitio original](../../legacy/README.md), pasados a datos. Los textos de las preguntas están [corregidos](#qué-se-corrigió). Está planeado que el backend nuevo los cargue; hoy ningún programa los usa.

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

## Estilo de los textos

- Español neutro, con «computadora», «archivo» y «arreglo». Las siglas y los términos en inglés se explican si hacen falta para entender, salvo que eso revele la respuesta.
- El enunciado es una pregunta, una frase que termina en dos puntos o una afirmación para decir si es verdadera. «Término: definición» pregunta si la definición corresponde a ese término.
- Las opciones empiezan con mayúscula y terminan en punto. El código y sus valores se escriben tal cual, sin punto: `accesskey`, `GET, POST`.
- Hay etiquetas HTML escritas como texto, por ejemplo `<head>`. Al mostrarlas hay que escaparlas para que el navegador no las interprete.

## De dónde salió

De las páginas de [`legacy/`](../../legacy/src/main/webapp/WEB-INF/paginas/):

- **Preguntas y opciones:** `preguntas/`. Se conservan los temas, los números y la cantidad de opciones, pero el texto ya no es una copia: está revisado.
- **Respuesta correcta:** la que puntúa la función `corregir` de cada cuestionario, salvo donde estaba mal.
- **Material:** `elemUsuario/contPrinInicio.jsp`, copiado tal cual, con sus errores de escritura.

Las fallas del sitio están explicadas en sus [flujos](../../docs/sitio-original/flujos.md#4-cuestionarios).

## Qué se corrigió

- **Escritura:** tildes, signos, concordancia y nombres de tecnologías, en casi todas las preguntas.
- **Respuesta equivocada:** Programación 2, HTML 5 y 6, Internet 25, Java 12 y 18, y JavaScript 10.
- **Más de una respuesta defendible, o ninguna clara:** se ajustaron el enunciado o las opciones para que haya una sola correcta. Por ejemplo, Java 33, Programación 22 y 27, y Software 10.
- **Preguntas que no tenían sentido:** Hardware 2, Programación 23 y 24 y Software 9 se reescribieron sobre el mismo tema.
- **Pregunta repetida:** HTML 7 decía lo mismo que Internet 4. Ahora trata del atributo `alt` de las imágenes.
- **Temas viejos:** los applets y los marcos se ubican en el tiempo, y HTML y el DOM siguen el estándar actual.
- **Letras:** Java 20 pasó de a, b, c, e a a, b, c, d. En Programación 21, la última opción repetía la c y ahora es la d.

## Diferencias que quedan

- **Orden:** el de Software 4 y 5 es el del cuestionario, que no coincide con el de la página de respuestas.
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
