# Infotest

Una página para practicar programación e informática con cuestionarios y material de estudio. Es para personas que están aprendiendo.

## En qué estado está

- **Sitio original (2019-2020):** su código está en [`legacy/`](legacy/README.md). Se puede [ver funcionando en tu máquina, con Docker](infra/legacy/README.md). Ahí se probaron el inicio, el registro, el inicio de sesión, que abran los 9 cuestionarios y completar el de CSS. Las primeras fallas encontradas están en esa misma página. Las que aparecieron al documentarlo, en sus [flujos](docs/sitio-original/flujos.md), paso a paso.
- **Versión nueva:** se está preparando y todavía no se puede usar. Por ahora están el [diseño, con sus piezas y su catálogo](packages/diseno/README.md), la estructura de carpetas, las [decisiones técnicas](docs/decisiones/README.md), las [preguntas y el material de estudio pasados a datos](services/contenido-inicial/README.md) y el [comienzo del backend](infra/local/README.md), que arranca con su base y todavía no tiene funciones.
- **Demo:** todavía no hay una publicada.

## Qué hace el sitio original

- Tiene 9 cuestionarios: Java, JavaScript, CSS, HTML, programación, páginas web, software, hardware e internet. Se responden sin crear una cuenta.
- Al pedir los resultados, muestra aciertos, fallos, preguntas sin responder, puntuación y porcentaje.
- Permite registrarse e iniciar sesión.
- Al entrar con una cuenta, muestra enlaces a videos, páginas y PDF para estudiar cada tema. Son de 2019-2020 y algunos ya no funcionan.
- Tiene una página con las respuestas de todos los cuestionarios. Algunas están mal.

| Inicio | Un cuestionario | Material de estudio |
|---|---|---|
| ![Página de inicio con las tarjetas de los cuestionarios de Java, JavaScript y CSS](docs/capturas/72195091-87658880-33ef-11ea-9c60-3fa5dbd1b684.png) | ![Primera pregunta del cuestionario de programación, con cuatro opciones y una marcada](docs/capturas/72195151-d8757c80-33ef-11ea-8117-80a73ab46e6d.png) | ![Página de una cuenta, con un saludo y una tabla de enlaces para estudiar Java](docs/capturas/72195366-ad3f5d00-33f0-11ea-9cf9-4138b8114284.png) |

Son capturas de esa época. [Ver las 12](docs/capturas/README.md).

## Hacia dónde va

El repositorio ya está ordenado y el sitio original se puede ver en Docker. **El punto 1 está hecho, y el 2 y el 3, empezados. Todo lo demás está planeado, no hecho:**

1. Documentar el sitio original: sus [flujos](docs/sitio-original/flujos.md), su [base de datos](docs/sitio-original/base-de-datos.md) y sus [preguntas y material de estudio pasados a datos](services/contenido-inicial/README.md).
2. Rehacer el backend como un solo programa ordenado por módulos, con pruebas y una base de datos nueva.
3. Definir una identidad visual nueva: están las [piezas y su catálogo](packages/diseno/README.md); falta el diseño de las pantallas.
4. Rehacer las pantallas y retirar el sitio original cuando la versión nueva haga todo lo que hace.
5. Sumar un panel para administrar preguntas y usuarios.
6. Agregar rutas de estudio y repaso de lo que se falló.
7. Separar el backend en servicios, de a uno.
8. Agregar comunidad y juegos: desafío diario, ranking y logros.
9. Dejarlo listo para publicar.

## Tecnologías

**Sitio original:** Java 8, Servlets, JSP, JavaScript, Bootstrap 4, MySQL y Maven.

**Versión nueva.** Cada enlace explica el porqué. En uso:

- [React con TypeScript](docs/decisiones/2026-12-25-react-typescript.md) para las piezas y, más adelante, las pantallas.
- [Storybook](docs/decisiones/2026-12-26-storybook.md) para el catálogo.
- [Java 25](docs/decisiones/2026-12-25-java.md) y [Spring Boot](docs/decisiones/2026-12-25-spring-boot.md) para el backend, que por ahora solo arranca.
- [GitHub Actions](docs/decisiones/2026-12-26-controles-automaticos.md) para los [controles de cada PR](docs/controles.md).
- [MySQL, con una base nueva](docs/decisiones/2026-12-25-base-nueva-mysql.md), dentro de Docker. Todavía no tiene tablas.

Todas las partes van a estar en [este mismo repositorio](docs/decisiones/2026-12-25-monorepo.md).

## Guía de carpetas

| Carpeta | Para qué sirve | Hoy |
|---|---|---|
| [`legacy/`](legacy/README.md) | El sitio original | Con código |
| [`docs/`](docs/README.md) | Las decisiones técnicas, la documentación del sitio original y las capturas | Con contenido |
| [`apps/`](apps/README.md) | Las pantallas: el sitio y el panel de administración | Planeado |
| [`services/`](services/README.md) | El backend | Con las preguntas y los enlaces en datos, y el backend que arranca, sin funciones |
| [`packages/`](packages/README.md) | Diseño, textos y tipos compartidos | El diseño; el resto, planeado |
| [`infra/`](infra/README.md) | Docker y configuración local | Levanta el sitio original y el backend nuevo |
| [`.github/`](docs/controles.md) | Los controles automáticos, el aviso de imágenes nuevas de Java y la [plantilla](.github/pull_request_template.md) para proponer cambios | En uso |

## Compilar el sitio original

Para verlo funcionando no hace falta este paso: seguí [infra/legacy](infra/legacy/README.md).

Si solo querés el archivo compilado, con Docker no hace falta instalar Java ni Maven. En Windows, desde PowerShell:

```powershell
cd legacy
docker run --rm -v "${PWD}:/app" -w /app maven:3.9.16-eclipse-temurin-8 mvn package
```

Este comando está comprobado en PowerShell. Con Java 8 y Maven instalados, alcanza con `mvn package` dentro de `legacy/`. El resultado es un archivo `.war` en `legacy/target/`.

**En otro servidor** no está probado. Hacen falta:

- Un servidor Java que admita `javax.servlet` (Servlet 4, de Java EE 8). Tomcat 10 o posterior no sirve, porque usa `jakarta.servlet`. Tomcat 9 necesita el ajuste que está en el [`Dockerfile`](infra/legacy/Dockerfile).
- Una base MySQL llamada `infotest` con la tabla `usuarios`, que se crea con [`01-esquema.sql`](infra/legacy/db/01-esquema.sql), deducido del código.
- Tres variables de entorno, definidas en ese servidor:

| Variable | Qué es |
|---|---|
| `DB_URL` | La dirección de la base |
| `DB_USER` | El usuario de la base |
| `DB_PASSWORD` | Su contraseña |

Si falta una, la aplicación avisa cuál. En [`legacy/.env.example`](legacy/.env.example) hay valores de ejemplo, pero la aplicación no lee ese archivo.

## Cómo colaborar

Los pasos y los formatos están en [CONTRIBUTING.md](CONTRIBUTING.md).

## Un poco de historia

Infotest empezó en diciembre de 2019. El historial de git se conserva desde el primer commit para mostrar cómo evolucionó el proyecto.
