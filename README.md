# page-test
Proyecto con Java (Servlet y JSP's), Bootstrap, HTML, CSS, JavaScript, MySQL.

## Carpetas

| Carpeta | Que hay |
|---|---|
| [`legacy/`](legacy/README.md) | El sitio actual, en Java con Servlets y JSP |
| [`docs/`](docs/README.md) | Documentacion: las capturas y las [decisiones](docs/decisiones/README.md) |
| [`apps/`](apps/README.md) | Planeado: sitio y panel de administracion |
| [`services/`](services/README.md) | Planeado: backend |
| [`packages/`](packages/README.md) | Planeado: diseño, textos y tipos compartidos |
| [`infra/`](infra/README.md) | Planeado: Docker y configuracion local |

Antes de hacer un cambio, leé [como colaborar](CONTRIBUTING.md).

## Esta pagina contiene:

- 9 tests, los cuales proporcionan la cantidad de fallos, aciertos, respuestas sin responder, puntuacion total y la nota final con porcentaje.

- Contiene la funcionalidad de registrarse e iniciar sesion.

- Tiene una seccion para los usuarios registrados, la cual contiene una pagina principal en donde los usuarios podran encontrar la informacion sobre los test en diferentes tablas, en la cual se dejan algunas recomendaciones para aprender mas!
Dentro de estas tablas hay PDFs, videos, paginas recomendadas para facilitar el aprendizaje de los temas que se muestran en los test.

- Ademas, contiene la seccion de preguntas y respuestas en donde el usuario podra verificar la correccion realizada en los test.

- Esta pagina cuenta con links distribuidos por diferentes secciones en toda la pagina, para que los usuarios puedan navegar en la pagina sin dificultades y mas rapido.

- Contiene alertas, explicaciones e instrucciones ubicadas en los diferentes aside que contiene la pagina para que el usuario no tenga ninguna duda al respecto de todas las funcionalidades y opciones que posee dentro de la pagina.

Lo que se busca en Infotest es que los usuarios tengan acceso a los test sin dificultades, siempre ofreciendole al mismo tiempo la posiblidad de mejorar su aprendizaje y de mejores resultados en los test si se registra en la pagina, y para acceder a mas informacion relacionada con los mismos.

Ademas, se espera seguir avanzando con el proyecto agregandole la funcionalidad de modificar su perfil y eliminarlo en caso de que lo deseen, junto con la posibilidad futura de crear una comunidad de desarrolladores en la que se puedan ayudar atraves de comentarios en una nueva seccion que se va a llamar: "Comunidad Infotest".

## ¡La finalidad del proyecto es aprender mas junto con otros desarrolladores o de manera autodidacta, con el material que se les ira proporcionando y actualizando a los usuarios, tambien motivar con los test a los desarrolladores para formar parte de Infotest!

## Visualizacion de la seccion de "Inicio":

![visualizacion pag1](docs/capturas/72195091-87658880-33ef-11ea-9c60-3fa5dbd1b684.png)
![visualizacion pag2](docs/capturas/72195110-a401c080-33ef-11ea-8349-48a8bab8b370.png)

## Visualizacion de los Tests:

![testprog1](docs/capturas/72195151-d8757c80-33ef-11ea-8117-80a73ab46e6d.png)
![testprog2](docs/capturas/72195208-ec20e300-33ef-11ea-95a5-7de4cfc20a0a.png)

## Visualizacion de la seccion de "Registrarse":

![registrarse1](docs/capturas/72195228-0b1f7500-33f0-11ea-8f60-f91121eb8b89.png)
![registrarse2](docs/capturas/72195251-2ab69d80-33f0-11ea-9fea-853f4b606f06.png)

## Visualizacion de la seccion de "Iniciar Sesion":

![iniciosesion1](docs/capturas/72195303-65203a80-33f0-11ea-87d0-6eeaa4d262c2.png)
![iniciosesion2](docs/capturas/72195335-85e89000-33f0-11ea-85a5-efe90c0db249.png)

## Visualizacion de la pagina principal que solo ve el usuario cuando inicia sesion correctamente:

![ispaginfotest1](docs/capturas/72195366-ad3f5d00-33f0-11ea-9cf9-4138b8114284.png)
![ispaginfotest2](docs/capturas/72195391-c9db9500-33f0-11ea-8368-b248f116f766.png)

## Visualizacion de la seccion de preguntas y respuestas:

![preg y resp](docs/capturas/72195436-09a27c80-33f1-11ea-8c3f-7327c6f10f46.png)
![preg y resp 2](docs/capturas/72195449-1d4de300-33f1-11ea-9a7c-5a21ccf1026f.png)

# Advertencia: 
- La conexion con la base de datos no esta en el codigo: se lee de las variables de entorno `DB_URL`, `DB_USER` y `DB_PASSWORD`. Si falta alguna, la aplicacion avisa cual. En `legacy/.env.example` estan los nombres con valores de ejemplo; la aplicacion no lee ese archivo por su cuenta, asi que hay que definirlas en el servidor.
- Los datos de los "usuarios" son de ejemplo.
