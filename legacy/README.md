# legacy

El sitio original, en Java con Servlets y JSP. Se retira cuando el nuevo haga todo lo que hace.

Para verlo funcionando en tu máquina, con Docker, seguí [infra/legacy](../infra/legacy/README.md). Cómo compilarlo y qué variables necesita está en el [README principal](../README.md#compilar-el-sitio-original).

## Dónde está cada cosa

| Carpeta | Qué tiene |
|---|---|
| [`src/main/java/web/`](src/main/java/web/) | Los Servlets: reciben cada pedido y eligen la página |
| [`src/main/java/datos/`](src/main/java/datos/) | La conexión y las consultas a la base |
| [`src/main/java/dominio/`](src/main/java/dominio/) | La clase `Usuario` |
| [`src/main/webapp/`](src/main/webapp/) | La entrada del sitio y, en `WEB-INF/`, su configuración |
| [`src/main/webapp/WEB-INF/paginas/`](src/main/webapp/WEB-INF/paginas/) | Las páginas JSP |

Dentro de `paginas/`:

| Carpeta | Qué tiene |
|---|---|
| [`masPag/`](src/main/webapp/WEB-INF/paginas/masPag/) | El contenido de las tres pestañas de la entrada: inicio, registrarse e iniciar sesión |
| [`test/`](src/main/webapp/WEB-INF/paginas/test/) | La página de cada cuestionario, que junta el cabecero, las preguntas y el pie. No son pruebas automáticas |
| [`preguntas/`](src/main/webapp/WEB-INF/paginas/preguntas/) | Las preguntas de cada cuestionario y el código que las corrige |
| [`respuestas/`](src/main/webapp/WEB-INF/paginas/respuestas/) | Las respuestas que el sitio da por correctas. Algunas están mal |
| [`usuarios/`](src/main/webapp/WEB-INF/paginas/usuarios/) | La página que se ve al iniciar sesión, con su menú y su pie |
| [`elemUsuario/`](src/main/webapp/WEB-INF/paginas/elemUsuario/) | Las tablas de enlaces para estudiar y la página de preguntas y respuestas |
| [`elementos/`](src/main/webapp/WEB-INF/paginas/elementos/) | Partes que usan otras páginas: cabeceros, pie, tarjetas de los cuestionarios y saludo |

[Volver al inicio](../README.md)
