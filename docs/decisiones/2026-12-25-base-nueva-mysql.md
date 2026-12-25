# Base nueva, desde cero, con MySQL 9.7.4.1

- **Estado:** propuesta
- **Fecha:** 2026-12-25
- **Quién decidió:** la dueña del proyecto
- **Tarea:** BASE-6, su código en el plan del proyecto
- **Motivos:** propuesta; falta que la dueña del proyecto los confirme

## Problema

El código actual usa una sola tabla de MySQL, `usuarios`. El repositorio no trae el esquema, es decir, las instrucciones para crearla: sus columnas se deducen de [`UsuarioDao`](../../legacy/src/main/java/datos/UsuarioDao.java). El código tampoco comprueba si el nombre de usuario o el email ya existen antes de guardarlos. Las preguntas y los resultados no están en la base.

## Opciones

Qué hacer con la base:

| Opción | A favor | En contra |
|---|---|---|
| Adaptar la vieja | Se conserva la tabla | Hay que deducir su esquema, y no guarda preguntas ni resultados |
| Empezar de cero | Se diseña con reglas claras desde el principio | Si hubiera usuarios en una base vieja, no se pasan |

Qué MySQL usar, según las [fechas de soporte](https://endoflife.date/mysql). LTS significa soporte largo. Tiene dos partes: [cinco años de soporte activo y tres de extendido](https://dev.mysql.com/doc/refman/9.7/en/mysql-releases.html). En la tabla, "final" es cuando termina el extendido:

| Opción | A favor | En contra |
|---|---|---|
| 8.0 | Es de la misma época que el sitio actual | [Sin soporte desde abril de 2026](https://www.mysql.com/support/eol-notice.html) |
| 8.4 (LTS) | Soporte activo hasta abril de 2029 y final en abril de 2032 | Dos años menos que la 9.7 |
| 9.7 (LTS) | Soporte activo hasta abril de 2031 y final en abril de 2034 | Lleva menos tiempo de uso |

## Decisión

Una base nueva, creada desde cero, con nombre de usuario y email únicos: no puede haber dos cuentas con el mismo nombre ni con el mismo email. Va a correr en MySQL 9.7.4.1, dentro de Docker.

- **MySQL**, porque es el motor que el proyecto ya usa.
- **9.7**, porque es la LTS con soporte más largo. El conector que trae definido Spring Boot 4.2.1, el 26.10.0, [admite MySQL 8.4 o posterior](https://dev.mysql.com/doc/connector-j/en/connector-j-versions.html).
- **9.7.4.1 y no 9.7.4**, porque es una [actualización crítica de seguridad](https://dev.mysql.com/doc/relnotes/mysql/9.7/en/news-9-7-4-1.html). La 9.7.4 figura entre las afectadas por [CVE-2026-114952](https://nvd.nist.gov/vuln/detail/CVE-2026-114952), una falla crítica. Un CVE es el código público que identifica una falla de seguridad conocida.
- **Docker**, para que todos usen la misma versión sin instalar MySQL en su computadora.

## Consecuencias

- **Se gana:** un esquema escrito en el repositorio. Está planeado que cada cambio sea una migración: un archivo con el paso exacto, guardado junto al código.
- **Se pierde:** cualquier cuenta que exista en una base vieja tendría que crearse de nuevo.
- **Hay que cambiar:** está planeado diseñar las tablas y armar los archivos de Docker. Que el nombre y el email no se repitan lo tiene que asegurar la base, no solo la pantalla.
- **Hay que cuidar:** escribir `9.7.4.1` completo en Docker. La etiqueta `9.7` [apunta a la última de esa rama](https://hub.docker.com/_/mysql) y cambia sola. La `9.7.4.1` también [se puede volver a publicar](https://docs.docker.com/build/building/best-practices/) con otro contenido, así que está planeado fijar además el identificador `sha256` de la imagen al armar Docker.

## Cuándo revisarla

- Cuando salga una actualización de seguridad de la rama 9.7.
- Si la herramienta de migraciones que se elija no admite MySQL 9.7.
