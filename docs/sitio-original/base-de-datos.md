# La base de datos del sitio original (deducida)

> **Ojo:** el esquema original no está en el repo. El esquema es la descripción de las tablas y sus columnas. Una tabla es como una planilla: cada fila es un registro, acá una cuenta, y cada columna es un dato. Todo lo que sigue **se dedujo del código**: la base real pudo ser distinta.

El esquema que se puede ejecutar está en [`01-esquema.sql`](../../infra/legacy/db/01-esquema.sql). SQL es el lenguaje para hablar con la base.

## Diagrama

El código usa una sola tabla, `usuarios`. `PK` significa clave primaria (_primary key_): el dato que identifica a cada fila.

```mermaid
---
title: Esquema deducido del código
---
erDiagram
    usuarios {
        int idusuarios PK
        varchar(255) nombre
        varchar(255) apellido
        varchar(255) email
        varchar(255) telefono
        varchar(255) password
        varchar(255) nombreusuario
        varchar(255) sexo
        varchar(255) edad
    }
```

`int` es un número entero. `varchar(255)` es un texto de hasta 255 caracteres.

## Columnas

"Obligatoria" habla del formulario de registro. Ahí la obligación la controla solo el navegador. El esquema deducido no la exige.

| Columna | Qué guarda | Tipo | ¿Obligatoria? | De dónde se dedujo |
|---|---|---|---|---|
| `idusuarios` | Número de cada cuenta | `int` | No se pide: lo pone la base | `UsuarioDao.listar` lo lee como número. `UsuarioDao.insertar` no lo manda |
| `nombre` | Nombre | `varchar(255)` | Sí | `UsuarioDao.insertar` y `registrarse.jsp` |
| `apellido` | Apellido | `varchar(255)` | Sí | Igual que `nombre` |
| `email` | Correo electrónico | `varchar(255)` | Sí | Igual que `nombre` |
| `telefono` | Teléfono | `varchar(255)` | No | Igual que `nombre` |
| `password` | Clave para entrar | `varchar(255)` | Sí | `UsuarioDao.insertar`, `Consultas.autenticacion` y `registrarse.jsp` |
| `nombreusuario` | Nombre para entrar | `varchar(255)` | Sí | Igual que `password` |
| `sexo` | `masculino` o `femenino`, según el formulario | `varchar(255)` | No | `UsuarioDao.insertar` y `registrarse.jsp` |
| `edad` | Edad, escrita como texto | `varchar(255)` | No | Igual que `sexo` |

Los archivos citados son:

- [`UsuarioDao.java`](../../legacy/src/main/java/datos/UsuarioDao.java): DAO (_Data Access Object_) es la clase que se ocupa de hablar con la base.
- [`Consultas.java`](../../legacy/src/main/java/datos/Consultas.java): comprueba el inicio de sesión.
- [`Usuario.java`](../../legacy/src/main/java/dominio/Usuario.java): representa a una persona registrada. Muestra los tipos que usa Java, no los de la base.
- [`registrarse.jsp`](../../legacy/src/main/webapp/WEB-INF/paginas/masPag/registrarse.jsp): el formulario de registro. JSP (_JavaServer Pages_) son páginas que arma el servidor con Java.

### Qué demuestra el código y qué se eligió

| El código demuestra | Es una elección de quien escribió el esquema |
|---|---|
| Los nombres de la tabla y de las columnas | El largo de 255 |
| Que `idusuarios` es un número y el resto se maneja como texto | Usar `int` y `varchar` |
| Que el programa no manda `idusuarios` al registrar | Que la base lo numere sola (`AUTO_INCREMENT`) |
| Que `idusuarios` se usa para buscar, cambiar y borrar una cuenta | Declararlo clave primaria |
| Que el formulario marca campos obligatorios | No poner `NOT NULL` (prohibir `NULL`, que es "sin dato") ni `UNIQUE` (prohibir repetidos) en las otras columnas |
| Nada sobre cómo se guardan las letras | `utf8mb4`, que admite acentos y emojis |

## Quién lee y quién escribe

Una consulta es un pedido a la base, para leer o cambiar datos.

| Qué hace | Dónde está | Cuándo se usa |
|---|---|---|
| Lee todas las cuentas, con todas sus columnas | `UsuarioDao.listar` | Al cargar el inicio a través de `ServletControlador` y después de un registro |
| Lee si hay una cuenta con ese usuario y esa clave | `Consultas.autenticacion` | Al iniciar sesión |
| Agrega una cuenta | `UsuarioDao.insertar` | Al registrarse |
| Lee, cambia o borra una cuenta | `UsuarioDao.encontrar`, `actualizar` y `eliminar` | Nunca: nadie los llama |

Un _servlet_, como `ServletControlador`, es la parte en Java que recibe los pedidos del navegador.

## Qué no guarda la base

No guarda preguntas, respuestas ni resultados. La evidencia:

- Todas las consultas SQL del código están en `UsuarioDao` y `Consultas`, y todas usan la tabla `usuarios`.
- Las preguntas están escritas dentro de las páginas, por ejemplo [`TestCSS.jsp`](../../legacy/src/main/webapp/WEB-INF/paginas/preguntas/TestCSS.jsp). Las respuestas también, por ejemplo [`respCSS.jsp`](../../legacy/src/main/webapp/WEB-INF/paginas/respuestas/respCSS.jsp).
- La nota la calcula el navegador con la función `corregir` de cada cuestionario. El botón hace el cálculo y muestra la nota: no la envía al servidor.

## Para mirar al hacer la base nueva

Son hechos del sitio original. Acá no se decide nada.

- La clave sin cifrar, las claves en los registros del programa, el nombre de usuario repetido y las mayúsculas en la clave: ver las [fallas del sitio original](../../infra/legacy/README.md#fallas-del-sitio-original).
- La edad es texto, y el formulario deja escribir cualquier cosa.
- Nada impide repetir el email: ni el programa lo comprueba ni el esquema deducido lo prohíbe.
- El formulario no pone un largo máximo a ningún campo.
- Un dato opcional puede quedar de dos formas: texto vacío (`telefono`, `edad`) o `NULL`, que es "sin dato" (`sexo` sin marcar).

Sobre nombre de usuario y email ya hay una [decisión para la base nueva](../decisiones/2026-12-25-base-nueva-mysql.md).

[Volver a docs](../README.md)
