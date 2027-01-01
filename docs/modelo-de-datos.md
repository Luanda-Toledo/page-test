# Modelo de datos

> **Estado: decidido, sin construir.** Es el diseño de las tablas del backend nuevo. En el repo todavía no hay ninguna: las crea la segunda parte de MONO-4. Las decisiones las tomó la dueña del proyecto entre el 2026-12-27 y el 2027-01-01, y lo que queda abierto está en [Falta definir](#10-falta-definir). El diseño se probó en una base descartable: ver [Qué se comprobó](#9-qué-se-comprobó).

Una **tabla** es como una planilla: cada fila es un registro, por ejemplo una cuenta, y cada columna es un dato. Esta página dice qué tablas hacen falta, qué guarda cada una y qué errores frena la base por su cuenta, aunque el programa se equivoque.

1. [Qué entra y qué no](#1-qué-entra-y-qué-no)
2. [Cómo leer esta página](#2-cómo-leer-esta-página)
3. [Identidad](#3-identidad)
4. [Aprendizaje](#4-aprendizaje)
5. [Datos personales y borrado](#5-datos-personales-y-borrado)
6. [Cómo se resuelve cada caso](#6-cómo-se-resuelve-cada-caso)
7. [Bases, permisos y migraciones](#7-bases-permisos-y-migraciones)
8. [Lo que tiene que cuidar cada tarea](#8-lo-que-tiene-que-cuidar-cada-tarea)
9. [Qué se comprobó](#9-qué-se-comprobó)
10. [Falta definir](#10-falta-definir)

Los códigos como `MONO-5` son tareas del plan del proyecto. Quién es dueño de cada dato está en [Módulos del backend](modulos.md).

## 1. Qué entra y qué no

Solo lo que se construye en la etapa 2. Una tabla nueva se agrega después con otra migración, que es un archivo con el paso exacto para cambiar la base.

| Módulo | Tablas ahora | Por qué |
|---|---|---|
| Identidad | 10 | Registro, ingreso, códigos, segundo paso, perfil, avisos de seguridad y borrado de la cuenta |
| Aprendizaje | 10 | Cuestionarios, preguntas e intentos |
| Notificaciones | Ninguna | En la etapa 2 solo manda emails. Sin tabla, un código nunca queda guardado a la vista. A cambio, si el programa se apaga justo antes de mandar un email, ese email se pierde. Si traía un código, la persona pide otro. Los avisos de seguridad no se pierden: los guarda Identidad [hasta mandarlos](#los-avisos-de-seguridad). El último email de un borrado sí se reintenta, porque la cuenta sigue en `BORRANDO`. Los envíos guardados llegan con MICRO-5 |
| Administración | Ninguna | Aparece en la etapa 5 |
| Comunidad | Ninguna | Aparece en la etapa 8 |

**Quedan para su tarea, en estos dos módulos:** material de estudio y temas (la primera tarea que los muestre), explicación de cada pregunta (APREN-1, APREN-2), consentimientos y textos legales (WEB-10, WEB-12), avatar elegido (MARCA-3, WEB-3), idioma preferido (WEB-6), si el teléfono está comprobado (COMU-7), alias (COMU-6) y qué hacer con los mensajes al borrar la cuenta (COMU-8).

**La lista de módulos que confirman su parte de un borrado** también espera. En la etapa 2, Aprendizaje no guarda ningún dato que haya que borrar, y la tabla estaría siempre vacía. Hace falta antes del primer módulo que sí, por ejemplo con las notas propias (APREN-11).

## 2. Cómo leer esta página

- **PK**, clave primaria: identifica a cada fila y no se repite. Puede ser más de una columna: entonces no se repite la combinación.
- **FK**, clave foránea: la base exige que lo nombrado exista en otra tabla. Se usa solo adentro de un módulo.
- **Única:** no puede haber dos filas con ese valor. Varias filas sin dato sí.
- **Control** (`CHECK`): una condición que toda fila tiene que cumplir. Si no, la base la rechaza.
- **Índice:** un atajo para encontrar filas sin leer toda la tabla. Ocupa lugar y hace más lento guardar: por eso cada uno dice qué consulta lo necesita. Una clave primaria o única ya es un índice.
- **¿Vacío?** Si admite `NULL`, que es "sin dato".

| Tipo | Qué guarda | Dónde se usa |
|---|---|---|
| `BIGINT`, `INT`, `SMALLINT` | Números enteros, de más grande a más chico | Números de cuenta y cantidades |
| `VARCHAR(n)` | Texto de hasta `n` caracteres | Nombres, emails y enunciados |
| `CHAR(n)` | Texto de `n` caracteres | El idioma, `es` o `en`, y la letra de una opción |
| `BINARY(n)`, `VARBINARY(n)` | Bytes | Hashes, claves al azar y datos cifrados |
| `DATETIME(6)` | Fecha y hora con microsegundos | Cuándo pasó o vence algo, siempre en UTC |
| `DATE` | Un día, sin hora | La fecha de nacimiento |
| `DECIMAL(5,2)` | Número con dos decimales, sin redondeos raros | La nota |
| `BOOLEAN` | Sí o no | Cuenta suspendida |

**UTC** es la hora de referencia mundial. Argentina está tres horas atrás.

**Un hash** es un cálculo que no se puede deshacer. Permite comprobar un dato sin guardarlo.

## 3. Identidad

```mermaid
---
title: Identidad (planeado)
---
erDiagram
    cuenta ||--o{ sesion : "abre"
    cuenta ||--o{ codigo : "recibe"
    cuenta ||--o{ cuenta_externa : "une"
    cuenta ||--o| segundo_paso : "configura"
    cuenta ||--o{ codigo_respaldo : "guarda"
    cuenta ||--o| pedido_borrado : "pide"
    cuenta ||--o| perfil : "completa"
    cuenta ||--o{ aviso_pendiente : "espera"
    cuenta {
        bigint id PK
        varchar(30) nombre_usuario UK
        varchar(254) email UK
        varchar(255) contrasena_hash
        varchar(20) estado
        datetime(6) verificar_antes_de
        datetime(6) borrar_desde
        boolean suspendida
        varchar(20) rol
        binary(16) clave_registro
        datetime(6) creada_en
    }
    sesion {
        bigint id PK
        bigint cuenta_id FK
        binary(16) identificador UK
        binary(32) token_hash
        binary(32) token_anterior_hash
        datetime(6) renovada_en
        datetime(6) vence_en
    }
    codigo {
        bigint cuenta_id PK, FK
        varchar(30) fin PK
        binary(32) codigo_hash
        varchar(254) email_nuevo
        datetime(6) vence_en
    }
    cuenta_externa {
        varchar(20) proveedor PK
        varchar(255) identificador PK
        bigint cuenta_id FK
    }
    segundo_paso {
        bigint cuenta_id PK, FK
        varbinary(255) clave_cifrada
        varbinary(255) clave_pendiente_cifrada
        bigint ultimo_periodo_usado
    }
    codigo_respaldo {
        bigint cuenta_id PK, FK
        binary(32) codigo_hash PK
    }
    pedido_borrado {
        bigint cuenta_id PK, FK
        datetime(6) pedido_en
        datetime(6) terminado_en
        binary(32) codigo_soporte_hash UK
    }
    perfil {
        bigint cuenta_id PK, FK
        varchar(100) nombre
        varchar(100) apellido
        varchar(20) sexo
        date fecha_nacimiento
        varchar(20) telefono
    }
    aviso_pendiente {
        bigint id PK
        bigint cuenta_id FK
        varchar(40) tipo
        varchar(254) email_anterior
        datetime(6) vence_en
    }
    limite_intentos {
        varchar(40) accion PK
        binary(32) clave PK
        int cantidad
        datetime(6) ultimo_en
        datetime(6) vence_en
    }
```

`||--o{` es "una cuenta tiene cero o muchas". `||--o|` es "una cuenta tiene cero o una". `UK` es única.

### `cuenta`

Una fila por persona. Al eliminar una cuenta se vacían sus datos y la fila queda, con el número. Eso lo cuida el programa: tiene permiso para borrar filas, porque lo necesita para limpiar las cuentas sin verificar que vencieron. **Tareas:** MONO-5, MONO-7, MONO-11 y MONO-12.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `id` | `BIGINT` | No | Número de cuenta. Lo pone la base y no se reutiliza |
| `nombre_usuario` | `VARCHAR(30)` | Sí | Vacío hasta verificar el email, y al borrar la cuenta. Solo [algunas letras y signos](#letras-y-nombres-parecidos) |
| `email` | `VARCHAR(254)` | Sí | Vacío solo al borrar la cuenta |
| `contrasena_hash` | `VARCHAR(255)` | Sí | Vacío hasta verificar el email, y si la cuenta nació con Google o GitHub |
| `estado` | `VARCHAR(20)` | No | Uno de los cinco de abajo |
| `verificar_antes_de` | `DATETIME(6)` | Sí | Cuándo vence si no verifica el email |
| `borrar_desde` | `DATETIME(6)` | Sí | Desde cuándo se borra. Se vacía si la persona recupera la cuenta |
| `suspendida` | `BOOLEAN` | No | Va aparte del estado: una cuenta suspendida sigue siendo activa o desactivada |
| `rol` | `VARCHAR(20)` | No | `COMUN` o `ADMINISTRADORA`. MONO-5 lo necesita: la sesión de la administradora dura menos. El programa no lo puede escribir: ver [Permisos](#permisos) |
| `clave_registro` | `BINARY(16)` | Sí | Clave al azar del envío que terminó [el registro](#el-registro). Queda hasta borrar la cuenta |
| `creada_en` | `DATETIME(6)` | No | Cuándo se registró. La lee la descarga de datos (MONO-12). No se puede reconstruir después |

| Estado | Qué significa | Sigue |
|---|---|---|
| `SIN_VERIFICAR` | Dejó su email y no puso el código. Todavía no tiene usuario ni contraseña | `ACTIVA`, o se borra la fila al vencer |
| `ACTIVA` | Puede usarse | `DESACTIVADA` |
| `DESACTIVADA` | Pidió eliminarla. Se recupera entrando | `ACTIVA` o `BORRANDO` |
| `BORRANDO` | Pasaron los 30 días. Ya no se recupera. De sus datos queda solo el email, hasta mandar el último mensaje | `ELIMINADA` |
| `ELIMINADA` | Queda el número, sin datos personales | Nada |

- **Únicas:** `nombre_usuario` y `email`. También sirven para buscar la cuenta al entrar.
- **Controles:** cada estado con los datos que le tocan, y ninguno más. Sin verificar, siempre con vencimiento. Desactivada, siempre con fecha de borrado. Email con arroba y sin espacios de ningún tipo. Están todos en [la migración](#lo-que-tiene-que-llevar-la-migración).
- **Índices:** `verificar_antes_de`, "cuentas sin verificar que ya vencieron", para limpiarlas. `estado` y `borrar_desde`, "desactivadas que ya toca borrar", y las que quedaron en `BORRANDO`.

### `sesion`

Una fila por cada lugar donde la persona está adentro. Salir es borrar la fila. **Tarea:** MONO-5.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `id` | `BIGINT` | No | Número de la sesión. Es lo que nombra el token corto |
| `cuenta_id` | `BIGINT` | No | De quién es. FK a `cuenta` |
| `identificador` | `BINARY(16)` | No | Valor al azar que no cambia. Viaja solo en la cookie de renovación |
| `token_hash` | `BINARY(32)` | No | Hash del último token de renovación entregado |
| `token_anterior_hash` | `BINARY(32)` | Sí | Hash del anterior, para distinguir dos pestañas de un robo. Vacío hasta la primera renovación |
| `renovada_en` | `DATETIME(6)` | No | Cuándo se entregó el último token. También sirve para cerrar la de la administradora si no la usa |
| `vence_en` | `DATETIME(6)` | No | Cuándo hay que volver a entrar. El plazo lo pone el programa, y renovar no lo mueve |

- **Única:** `identificador`, para encontrarla al renovar.
- **Índices:** `cuenta_id`, "todas las sesiones de una cuenta", para cerrarlas al suspender o cambiar la contraseña. `vence_en`, "sesiones vencidas", para limpiarlas.

### `codigo`

El código que se manda por email. Hay uno vivo por cuenta y por fin: pedir otro pisa el anterior. **Tareas:** MONO-7 y MONO-12.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `cuenta_id` | `BIGINT` | No | De quién es. FK a `cuenta` |
| `fin` | `VARCHAR(30)` | No | `VERIFICAR_EMAIL`, `RECUPERAR_CONTRASENA` o `CAMBIAR_EMAIL` |
| `codigo_hash` | `BINARY(32)` | No | Hash del código junto con el número de cuenta y el fin, hecho con una clave del servidor. Así un código no sirve en otra cuenta ni para otro fin |
| `email_nuevo` | `VARCHAR(254)` | Sí | Solo al cambiar el email, hasta confirmarlo |
| `vence_en` | `DATETIME(6)` | No | Hasta cuándo sirve |

- **PK:** `cuenta_id` y `fin`.
- **Controles:** el fin está en la lista. `email_nuevo` está solo si el fin es cambiar el email, y cumple lo mismo que el email de `cuenta`.
- **Índice** `vence_en`: "códigos vencidos", para limpiarlos.

### `limite_intentos`

Cuenta los intentos repetidos: de entrar, de registrarse, de pedir códigos y de acertarlos. **Tareas:** MONO-6, MONO-7 y MONO-19.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `accion` | `VARCHAR(40)` | No | Qué se intenta y contra qué se cuenta, por ejemplo entrar, por origen |
| `clave` | `BINARY(32)` | No | Hash, con una clave del servidor, del número de cuenta, del email o de la dirección de red. Así no quedan a la vista. Si el email ya tiene una fila en `cuenta`, se cuenta por el número: las variantes `Ana@`, `aNa@` y `ａna@` dan hashes distintos, pero son la misma fila |
| `cantidad` | `INT` | No | Cuántas veces |
| `ultimo_en` | `DATETIME(6)` | No | El último, para calcular cuánto esperar |
| `vence_en` | `DATETIME(6)` | No | Cuándo se olvida. No hay bloqueo para siempre |

- **PK:** `accion` y `clave`. No tiene FK: también cuenta intentos con un email que no existe.
- **Índice** `vence_en`: "filas vencidas", para limpiarlas.

### `cuenta_externa`

Las cuentas de Google y GitHub unidas. **Tarea:** MONO-8.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `proveedor` | `VARCHAR(20)` | No | `GOOGLE` o `GITHUB` |
| `identificador` | `VARCHAR(255)` | No | El que da el proveedor y no cambia: `sub` en Google, `id` en GitHub. Nunca el email ni el nombre de usuario de GitHub, que pueden cambiar de dueño |
| `cuenta_id` | `BIGINT` | No | A qué cuenta entra. FK a `cuenta` |

- **PK:** `proveedor` e `identificador`: una cuenta de Google entra a una sola de Infotest.
- **Única:** `cuenta_id` y `proveedor`: una de cada proveedor por persona. También sirve para listar las unidas.

### `segundo_paso`

La clave que comparten el servidor y la aplicación de códigos. **Tarea:** MONO-19.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `cuenta_id` | `BIGINT` | No | De quién es. PK y FK a `cuenta` |
| `clave_cifrada` | `VARBINARY(255)` | Sí | La clave en uso. Vacía mientras se configura por primera vez |
| `clave_pendiente_cifrada` | `VARBINARY(255)` | Sí | La nueva, hasta que se confirma con un código. La anterior sigue sirviendo |
| `ultimo_periodo_usado` | `BIGINT` | No | La aplicación cambia de código cada 30 segundos. Este es el número del último período usado |

- **Control:** al menos una de las dos claves.
- **Va cifrada y no con hash:** el servidor tiene que leerla para calcular el código. La clave que la descifra no está en la base.
- **Qué hay adentro de la columna,** en este orden: el número de la clave de cifrado usada, para poder cambiarla; un valor al azar que no se repite (*nonce*); y el resultado de AES-GCM, un cifrado que además detecta cambios. El número de cuenta entra en el cálculo como dato autenticado: si alguien copia la fila a otra cuenta, no se puede descifrar.

### `codigo_respaldo`

Los códigos para entrar sin el celular. Usar uno es borrar su fila. **Tarea:** MONO-19.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `cuenta_id` | `BIGINT` | No | De quién es. FK a `cuenta` |
| `codigo_hash` | `BINARY(32)` | No | Hash simple del código |

- **PK:** las dos columnas.
- **Por qué alcanza un hash simple:** cada código tiene 112 bits al azar o más. Con ese largo no se puede adivinar probando, ni con una copia de la base. Es el mínimo que pide [NIST para no exigir un hash lento](https://pages.nist.gov/800-63-4/sp800-63b.html).

### `pedido_borrado`

El pedido de eliminar la cuenta. La fecha final está en `cuenta`. Si la persona la recupera, esta fila se borra. **Tarea:** MONO-12.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `cuenta_id` | `BIGINT` | No | Qué cuenta. PK y FK a `cuenta` |
| `pedido_en` | `DATETIME(6)` | No | Cuándo lo pidió |
| `terminado_en` | `DATETIME(6)` | Sí | Cuándo se completó. Vacío: falta algo |
| `codigo_soporte_hash` | `BINARY(32)` | Sí | Hash simple del código para pedir soporte, de 128 bits al azar. Se crea al mandar el último email |

- **PK:** un solo pedido por cuenta. El estado es el de la cuenta: no se guarda dos veces.
- **Única:** `codigo_soporte_hash`, para "encontrar la cuenta de este código".

### `perfil`

Los datos opcionales. La persona los completa en su perfil: el registro no los pide. **Tareas:** MONO-12, y las pantallas en WEB-3.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `cuenta_id` | `BIGINT` | No | De quién es. PK y FK a `cuenta` |
| `nombre` | `VARCHAR(100)` | Sí | Nombre |
| `apellido` | `VARCHAR(100)` | Sí | Apellido |
| `sexo` | `VARCHAR(20)` | Sí | `FEMENINO`, `MASCULINO`, `OTRO` o `PREFIERO_NO_DECIR`. Vacío: no contestó |
| `fecha_nacimiento` | `DATE` | Sí | Día, mes y año. La edad se calcula: guardada, quedaría vieja |
| `telefono` | `VARCHAR(20)` | Sí | Sin comprobar hasta COMU-7, que lo comprueba por SMS. Hace falta solo para publicar en la comunidad |

- **Controles:** `sexo` está en la lista o es `NULL`. Los otros textos están completos o son `NULL`: uno en blanco contaría como completo.
- **El porcentaje completo no se guarda: se calcula.** Cuenta siete datos: usuario y email, que están siempre, y los cinco de esta tabla. "Prefiero no decirlo" cuenta como completo, porque es una respuesta.
- **Cómo se redondea:** completos × 100 ÷ 7, al entero más cercano. Da 29, 43, 57, 71, 86 y 100: empieza en 29 %, y llega a 100 solo con los siete.
- **El recordatorio:** cada vez que inicia sesión se le dice a la persona lo que le falta, hasta que llegue a 100.
- **Por qué una tabla aparte y no más columnas en `cuenta`:** `cuenta` se lee en cada pedido para saber si la persona puede entrar, y ahí estos datos no hacen falta. Al borrar la cuenta alcanza con borrar una fila, sin sumar cinco columnas al control de cada estado. En contra, mostrar el perfil lee dos tablas.
- **Quién lo lee:** solo su dueña. Qué puede ver la administradora se define en ADMIN-3.
- **La fecha de nacimiento revela quién es menor de edad.** Qué se hace con eso se define en WEB-10.

### `aviso_pendiente`

Los avisos de seguridad que todavía no salieron por email. Se guardan junto con lo que avisan y se borran al enviarlos. **Tareas:** MONO-7, MONO-12 y MONO-19.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `id` | `BIGINT` | No | PK |
| `cuenta_id` | `BIGINT` | No | A quién se le avisa. FK a `cuenta` |
| `tipo` | `VARCHAR(40)` | No | `BORRADO_PEDIDO`, `EMAIL_CAMBIADO`, `CONTRASENA_CAMBIADA`, `SEGUNDO_PASO_CAMBIADO` o `REGISTRO_CON_EMAIL_EN_USO` |
| `email_anterior` | `VARCHAR(254)` | Sí | Solo si cambió el email: el aviso va a la dirección anterior, que en `cuenta` ya no está |
| `vence_en` | `DATETIME(6)` | No | Hasta cuándo se intenta mandar. El plazo máximo [falta fijarlo](#10-falta-definir) |

- **Nunca lleva un código ni una contraseña.** No hay ninguna columna para eso.
- **Controles:** el tipo está en la lista. `email_anterior` está solo si cambió el email, y cumple lo mismo que el email de `cuenta`.
- **Índice** `cuenta_id`: "avisos de esta cuenta", para borrarlos con ella.

## 4. Aprendizaje

Una pregunta tiene **versiones**. Corregir un texto agrega una versión; la anterior queda como estaba.

```mermaid
---
title: Aprendizaje (planeado)
---
erDiagram
    cuestionario ||--o{ cuestionario_texto : "se llama"
    cuestionario ||--o{ pregunta : "tiene"
    pregunta ||--o{ pregunta_version : "cambia"
    pregunta_version ||--o{ pregunta_texto : "dice"
    pregunta_version ||--o{ opcion : "ofrece"
    opcion ||--o{ opcion_texto : "dice"
    opcion ||--o| respuesta_correcta : "puede ser"
    cuestionario ||--o{ intento : "se responde"
    intento ||--o{ intento_pregunta : "muestra"
    pregunta_texto ||--o{ intento_pregunta : "se muestra"
    opcion |o--o{ intento_pregunta : "se elige"
    cuestionario {
        bigint id PK
        varchar(30) codigo UK
    }
    cuestionario_texto {
        bigint cuestionario_id PK, FK
        char(2) idioma PK
        varchar(100) nombre
    }
    pregunta {
        bigint id PK
        bigint cuestionario_id FK
        varchar(40) codigo UK
        smallint numero
    }
    pregunta_version {
        bigint id PK
        bigint pregunta_id FK
        int numero
        varchar(10) nivel
    }
    pregunta_texto {
        bigint version_id PK, FK
        char(2) idioma PK
        varchar(2000) enunciado
    }
    opcion {
        bigint version_id PK, FK
        char(1) letra PK
    }
    opcion_texto {
        bigint version_id PK, FK
        char(1) letra PK, FK
        char(2) idioma PK
        varchar(1000) texto
    }
    respuesta_correcta {
        bigint version_id PK, FK
        char(1) letra FK
    }
    intento {
        bigint id PK
        bigint cuenta_id "número, sin FK"
        bigint cuestionario_id FK
        binary(16) clave_inicio
        datetime(6) empezado_en
        datetime(6) terminado_en
        decimal(5,2) nota
    }
    intento_pregunta {
        bigint intento_id PK, FK
        smallint orden PK
        bigint version_id FK
        char(2) idioma FK
        char(1) letra_elegida FK
    }
```

`intento.cuenta_id` es el número de una cuenta de Identidad. No es una clave foránea: es otro módulo, y por eso no hay línea.

Las tablas del contenido las necesita MONO-9. Las de intentos, MONO-9, MONO-10 y MONO-11.

### `cuestionario` y `cuestionario_texto`

Los nueve cuestionarios, y su nombre en cada idioma.

| Tabla | Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|---|
| `cuestionario` | `id` | `BIGINT` | No | PK |
| `cuestionario` | `codigo` | `VARCHAR(30)` | No | Nombre fijo, por ejemplo `css`. Única: evita cargarlo dos veces |
| `cuestionario_texto` | `cuestionario_id` | `BIGINT` | No | FK a `cuestionario` |
| `cuestionario_texto` | `idioma` | `CHAR(2)` | No | `es` o `en`. PK junto con la anterior |
| `cuestionario_texto` | `nombre` | `VARCHAR(100)` | No | El que se muestra |

### `pregunta`

La pregunta como identidad fija. El texto está en su versión.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `id` | `BIGINT` | No | PK |
| `cuestionario_id` | `BIGINT` | No | FK a `cuestionario` |
| `codigo` | `VARCHAR(40)` | No | El `id` de los [datos iniciales](../services/contenido-inicial/README.md), por ejemplo `css-01`. Única |
| `numero` | `SMALLINT` | No | Su lugar en el cuestionario |

- **Única:** `cuestionario_id` y `numero`. También sirve para "las preguntas de este cuestionario, en orden".

### `pregunta_version`

Una fila por cada vez que cambió. La vigente es la de número más alto.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `id` | `BIGINT` | No | PK |
| `pregunta_id` | `BIGINT` | No | FK a `pregunta` |
| `numero` | `INT` | No | 1, 2, 3... |
| `nivel` | `VARCHAR(10)` | Sí | `FACIL`, `MEDIA` o `DIFICIL`. Vacío hasta APREN-1 |

- **Única:** `pregunta_id` y `numero`. También sirve para "la última versión de esta pregunta".
- **Control:** el nivel está en la lista, o vacío.

### `pregunta_texto`, `opcion` y `opcion_texto`

Lo que dice cada versión, en cada idioma. La opción más larga de hoy tiene 180 caracteres y el enunciado más largo, 270.

| Tabla | Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|---|
| `pregunta_texto` | `version_id` | `BIGINT` | No | FK a `pregunta_version` |
| `pregunta_texto` | `idioma` | `CHAR(2)` | No | PK junto con la anterior |
| `pregunta_texto` | `enunciado` | `VARCHAR(2000)` | No | El texto de la pregunta |
| `opcion` | `version_id` | `BIGINT` | No | FK a `pregunta_version` |
| `opcion` | `letra` | `CHAR(1)` | No | `a`, `b`, `c` o `d`. PK junto con la anterior |
| `opcion_texto` | `version_id`, `letra` | `BIGINT`, `CHAR(1)` | No | FK a `opcion` |
| `opcion_texto` | `idioma` | `CHAR(2)` | No | PK junto con las dos anteriores |
| `opcion_texto` | `texto` | `VARCHAR(1000)` | No | El texto de la opción |

### `respuesta_correcta`

Qué opción es la correcta. Está en una tabla aparte para que mostrar una pregunta no lea nunca la respuesta por error.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `version_id` | `BIGINT` | No | PK: una sola correcta por versión |
| `letra` | `CHAR(1)` | No | Cuál es |

- **FK:** `version_id` y `letra` a `opcion`: la correcta tiene que ser una de sus opciones. Su **índice** existe porque MySQL lo pide para la FK.
- **La base no garantiza que haya una.** Una versión sin correcta se puede guardar. Lo comprueba la carga.

### `intento`

Una vez que alguien responde un cuestionario.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `id` | `BIGINT` | No | PK |
| `cuenta_id` | `BIGINT` | No | Número de cuenta, sin FK |
| `cuestionario_id` | `BIGINT` | No | FK a `cuestionario` |
| `clave_inicio` | `BINARY(16)` | No | Clave al azar del pedido de empezar |
| `empezado_en` | `DATETIME(6)` | No | Lo pone el servidor |
| `terminado_en` | `DATETIME(6)` | Sí | Vacío mientras se responde |
| `nota` | `DECIMAL(5,2)` | Sí | Se guarda para que no cambie si cambia la regla. El tipo admite de 0 a 10 o de 0 a 100: no fija cuál |

- **Única:** `cuenta_id` y `clave_inicio`: tocar dos veces "Empezar" no crea dos intentos.
- **Controles:** hay nota solo si terminó, y no termina antes de empezar.
- **Índices:** `cuenta_id` y `terminado_en`, "el historial de esta cuenta, de lo más nuevo a lo más viejo". `cuestionario_id`, que MySQL pide para la FK.

El tiempo, los aciertos, los errores y el resumen por nivel no se guardan: se calculan con estas tablas.

**Lo que la base no frena:** que el programa cambie la nota o una respuesta de un intento terminado, o que ponga en un intento una pregunta de otro cuestionario. Impedirlo pide dos tablas más, donde solo se pueda agregar. Se propone que lo cuiden MONO-9 y MONO-10, con sus pruebas.

### `intento_pregunta`

Qué preguntas le tocaron y qué eligió. Se llena al empezar, con la versión de ese momento.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `intento_id` | `BIGINT` | No | FK a `intento` |
| `orden` | `SMALLINT` | No | En qué lugar apareció. PK junto con la anterior |
| `version_id` | `BIGINT` | No | Qué versión vio |
| `idioma` | `CHAR(2)` | No | En qué idioma la vio. Si faltaba el inglés, dice `es` |
| `letra_elegida` | `CHAR(1)` | Sí | Vacía: no respondió |

- **Única:** `intento_id` y `version_id`: una pregunta no aparece dos veces.
- **FK:** `version_id` y `letra_elegida` a `opcion`: no se puede elegir una que no existe. `version_id` e `idioma` a `pregunta_texto`: no se puede anotar un idioma que no estaba, ni borrar un enunciado que alguien vio.
- **Índices:** uno por cada una de esas dos FK, porque MySQL los pide. El de `letra_elegida` es también el que va a usar "preguntas más falladas" (ADMIN-5).

## 5. Datos personales y borrado

Sigue el recorrido de [Borrar la cuenta](modulos.md#borrar-la-cuenta-y-descargar-los-datos). La fila de `cuenta` queda, así que las otras tablas no se vacían solas: el programa borra cada una.

| Dato | Qué pasa |
|---|---|
| `sesion` | Se borran al empezar, cuando la cuenta se desactiva |
| `cuenta`: `nombre_usuario`, `contrasena_hash`, `clave_registro` | Se vacían a los 30 días |
| `perfil`: nombre, apellido, sexo, fecha de nacimiento y teléfono | Se borra la fila a los 30 días |
| `aviso_pendiente`, con el `email_anterior` | Se borra al enviarlo, al vencer o a los 30 días, lo que pase primero. Se vuelve a borrar al pasar a `ELIMINADA`: mientras está `BORRANDO`, el email sigue ocupado y puede nacer otro aviso |
| `cuenta.verificar_antes_de` | Ya está vacía: se vacía al verificar el email |
| `codigo`, con el `email_nuevo` | Se borra al desactivar la cuenta. Si después nace otro, se borra al vencer o a los 30 días |
| `segundo_paso`, `codigo_respaldo`, `cuenta_externa` | Se borran a los 30 días. Hasta ahí hacen falta para recuperar la cuenta entrando |
| `cuenta.email` | Se vacía después del último email |
| `limite_intentos` | No tiene el dato a la vista. Se borra solo al vencer |
| `cuenta`: `id`, `estado`, `borrar_desde` | Quedan |
| `cuenta`: `rol`, `suspendida`, `creada_en` | Quedan junto al número. La página de privacidad lo tiene que decir (WEB-12) |
| `pedido_borrado` | Queda: número, fechas y hash del código |
| `intento`, `intento_pregunta` | Quedan, unidos solo al número de cuenta |
| Contenido: cuestionarios y preguntas | No es de ninguna persona |
| Cuenta sin verificar que vence | Se borra la fila entera, con su código. No tiene nada más |

**La descarga** se arma con estas tablas y se entrega en el momento. No se guarda en el servidor, ni entera ni por partes. Lleva los datos de la cuenta, el perfil y los intentos. No lleva hashes ni claves: son secretos para entrar, no información sobre la persona.

**Qué garantiza la base:**

- Una cuenta `BORRANDO` no tiene nombre ni contraseña, solo el email. Una `ELIMINADA` no tiene ninguno.
- Una cuenta desactivada siempre tiene fecha de borrado: no puede quedar olvidada con sus datos.

**Qué no garantiza:**

- Que se hayan vaciado las otras tablas. Lo tiene que comprobar una prueba de MONO-12 que busque en todas.
- Que una cuenta desactivada tenga su fila en `pedido_borrado`. El programa guarda las dos cosas juntas. Si faltara, el borrado igual se hace, porque la fecha está en `cuenta`.
- Que nadie borre la fila de una cuenta en uso. La frena solo si tiene algo unido: una sesión, el segundo paso, un código de respaldo, Google o GitHub, el perfil, un aviso o un pedido de borrado.

### El registro de cambios de MySQL

MySQL anota cada cambio en un archivo aparte, el *binlog*. Sirve para copiar la base a otro servidor y para volver a un momento exacto. También guarda los datos **después de borrarlos**: en la prueba, un email ya borrado de la tabla seguía ahí.

Hoy los guarda [30 días](https://dev.mysql.com/doc/refman/9.7/en/replication-options-binary-log.html), y puede ser más: MySQL borra los vencidos solo al arrancar o al pasar a un archivo nuevo. Se propone que duren **7 días** y que haya un archivo nuevo por día. Lo configura infraestructura, y se confirma en FINAL-4 junto con las copias de seguridad.

## 6. Cómo se resuelve cada caso

Varias soluciones usan la misma idea: **un cambio con condición**. El programa pide "borrá este código si todavía está" y la base contesta cuántas filas cambió. Si dos pedidos llegan a la vez, la base los atiende de a uno: el primero recibe 1 y el segundo, 0. Quien recibe 0 no sigue.

| Caso | Cómo se resuelve | Qué lo garantiza |
|---|---|---|
| Usuario y email únicos | `Ana@x` y `ana@x` son el mismo. Los acentos y la eñe sí cuentan: `pena` y `peña` son [dos usuarios distintos](#letras-y-nombres-parecidos), y dos emails así pueden ser dos buzones | Las dos claves únicas y cómo compara cada columna |
| Email ocupado durante los 30 días, y libre después | La cuenta desactivada conserva su email. Al terminar se vacía, y puede haber muchas filas vacías | La misma clave única |
| Cuenta sin verificar que vence | Una tarea del programa borra las vencidas. El registro también borra la vencida que ocupe ese email, sin esperar a la tarea | Un control exige el vencimiento. Que se borre lo hace el programa |
| Contraseña | Hash lento, hecho para contraseñas. Cuál se elige en MONO-5 | Lo hace el programa: la base no puede saber si un texto es un hash |
| Códigos cortos | Un código de pocos números se adivina aunque tenga hash. Por eso el hash usa una clave del servidor que no está en la base | Sin esa clave, una copia de la base no alcanza |
| Código de un solo uso | Usarlo es borrarlo, con condición | Un segundo pedido borra 0 filas |
| Pedir otro código no reinicia los intentos | Se cuentan en otra tabla | `codigo` y `limite_intentos` son independientes |
| Mismo código de la aplicación dos veces | Se acepta solo si su período es mayor que el último usado. [El estándar pide no aceptarlo dos veces](https://www.rfc-editor.org/rfc/rfc6238) | Cambio con condición en `segundo_paso` |
| Sesión robada | Cada renovación cambia el token. Si llega uno viejo, alguien tiene una copia: se borra la sesión y quedan afuera las dos partes. La excepción son [dos pestañas a la vez](#dos-pestañas-a-la-vez) | Cambio con condición sobre `token_hash` |
| Cortar en el momento | Cada pedido comprueba que la sesión exista y que la cuenta esté activa y sin suspender | Lo hace el programa. La base lo resuelve por clave primaria |
| Nadie se hace administradora desde el sitio | El programa no puede escribir `rol`, ni al crear una cuenta ni al cambiarla. La administradora se crea por otra vía (ADMIN-1) | Los permisos del usuario de la base |
| Recuperar la cuenta justo cuando empieza el borrado | Las dos cosas piden que siga `DESACTIVADA` | Gana una sola |
| Código de soporte | 128 bits al azar. Con su hash se encuentra el número de cuenta. Si el último email falla, el reintento lleva un código nuevo: vale el del último enviado | Clave única. La cuenta `ELIMINADA` no tiene contraseña: no sirve para entrar |
| Registro repetido | El primer envío pisa el código anterior. El segundo se reconoce por su `clave_registro`: ver [El registro](#el-registro) | Email único y cambio con condición sobre `estado` |
| Google o GitHub traen un email que alguien empezó a registrar | Se activa esa misma fila, se reemplaza su email por el que verificó el proveedor y se borra su código, todo junto. No se crea otra | El email único, y el control que impide que la fila tuviera algo más que el email |
| Intento puntuado dos veces | Se termina con la condición de que no esté terminado. La nota y las respuestas se guardan juntas o no se guarda nada | Un segundo envío cambia 0 filas, también a la vez. Depende de que el programa ponga la condición |
| Nivel que falta | Se completa en la versión que ya existe. Los intentos viejos lo muestran desde ese momento | La columna admite vacío. Que no se cambie uno ya cargado lo cuida el programa |
| Inglés que llega después | Se agregan filas de texto con `en`. Mientras falta, la pregunta se muestra en español. Un intento viejo sigue en el idioma en que se vio, porque quedó anotado | PK con el idioma, y la FK de `intento_pregunta`. Que estén todas las opciones lo comprueba la carga |

### El registro

Son dos envíos:

| Envío | Qué trae | Qué se guarda | Si llega dos veces |
|---|---|---|---|
| 1. Email | El email | La fila `SIN_VERIFICAR`, solo con el email, y el hash del código | Queda una fila, porque el email es único. El email y el código nuevos pisan los anteriores, juntos |
| 2. Final | Email, código, usuario, contraseña y `clave_registro` | Usuario, hash de la contraseña y clave. La cuenta pasa a `ACTIVA` y se borra el código | El que llega tarde cambia 0 filas. Lee la cuenta por su email: si la clave es la misma, es su propio envío repetido y recibe la misma respuesta. Si no, se responde lo mismo que con un código equivocado |

**Por qué así.** Nadie tiene que poder averiguar si un email tiene cuenta. Con todo en un solo formulario, el usuario lo delata: alguien prueba un email ajeno con el usuario `sonda1` y después mira si `sonda1` quedó ocupado. En la prueba pasó. Con dos envíos, antes del código no se guarda ningún usuario.

- **La `clave_registro` no se vacía al activar la cuenta.** La repetición llega después de eso: sin la clave, no se podría reconocer. No es única en la base, porque la cuenta se busca por el email. Solo sirve para repetir la respuesta: no abre una sesión.
- **Si alguien registra tu email antes que vos,** no deja nada suyo. Cuando te registrás se usa la misma fila, con un código nuevo, y el usuario y la contraseña los elegís vos.
- **El email de una fila `SIN_VERIFICAR` se reemplaza por el último que se escribió,** en la misma transacción que el código, y el código va a esa dirección. La base toma como iguales emails que pueden ser buzones distintos: `Ana@` y `ana@`, o una `a` común y una `ａ` ancha. Si quedara el primero, el código le llegaría a quien escribió la variante. El límite de pedidos se comprueba antes, contando por número de cuenta: si se llegó, no cambia ni el email ni el código. En una cuenta ya verificada, el email no se toca.
- **Quien entra con Google o GitHub** todavía no eligió usuario. Espera en una cookie cifrada, que dura unos minutos y no se guarda en la base. La cuenta y la unión se crean juntas, al elegirlo, y ese envío también lleva `clave_registro`. Si el email ya tenía una fila `SIN_VERIFICAR`, se activa esa, con el email que verificó el proveedor en lugar del guardado, y se borra su código. Así no queda ni la variante que escribió quien la empezó ni un código que le sirva.
- **Si el usuario está ocupado,** se avisa y el código sigue sirviendo. No dice de qué email es.
- **En contra:** hay que abrir el email antes de terminar.

### Los avisos de seguridad

Son emails que la persona no espera: empezó el borrado de su cuenta, cambió el email, cambió la contraseña, cambió el segundo paso, o alguien quiso registrarse con su email. Si otra persona entró a su cuenta, son la forma de enterarse. Por eso se guardan hasta mandarlos.

El de la contraseña sale siempre que cambia, desde el perfil o al recuperarla. OWASP [lo recomienda al recuperarla](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html). El email no lleva la contraseña.

Cada aviso va al email que la cuenta tiene al enviarlo, salvo `EMAIL_CAMBIADO`, que va al anterior. Si el email cambia antes de que salga `CONTRASENA_CAMBIADA`, ese aviso llega a la dirección nueva. A la anterior le llega igual `EMAIL_CAMBIADO`, y así se entera quien la usaba.

Si el programa se apaga justo después de mandar uno y antes de borrarlo, sale dos veces. Es preferible a que no salga.

### Letras y nombres parecidos

El usuario admite letras de la `a` a la `z`, vocales con acento, `ü`, `ñ`, números, punto, guion y guion bajo. Sin espacios. Así quedan afuera la `а` rusa, que se ve igual que la `a`, los caracteres invisibles y los emojis. También la `ç` y otras letras de otros idiomas.

**Riesgo que se acepta:** `pena` y `peña`, o `lucia` y `lucía`, pueden ser dos personas. Alguien puede elegir un nombre casi igual a otro para hacerse pasar por esa persona. Está en los [riesgos que se aceptan](modelo-de-amenazas.md#5-riesgos-que-se-aceptan-por-ahora).

### Dos pestañas a la vez

Si dos pestañas renuevan la sesión en el mismo momento, la segunda trae un token que acaba de cambiar. Sin más datos, parece un robo. Por eso se guarda también el hash del anterior:

| Qué token llega | Qué se responde |
|---|---|
| El actual | Se entrega uno nuevo, y el actual pasa a ser el anterior |
| El anterior, dentro de los 10 segundos | "Reintentá". No se entrega nada ni se cierra la sesión. El navegador ya tiene la cookie nueva, que recibió la otra pestaña, y al reintentar funciona |
| El anterior, más tarde, o cualquier otro más viejo | Es un robo: se borra la sesión |

A quien robó un token anterior, "reintentá" no le sirve: no recibe nada.

**Cuidado en el programa.** Si dos renovaciones llegan juntas con el mismo token, una cambia 0 filas. Para saber si es una pestaña o un robo hay que volver a leer la fila, **fuera de esa transacción**. Una transacción es un grupo de cambios que se guarda entero o no se guarda. Adentro, MySQL sigue mostrando la fila como estaba al empezar, y una pestaña común parecería un robo.

**Lo que no resuelve:** si la respuesta con el token nuevo se pierde, por ejemplo porque se cortó internet, el navegador se queda con el anterior. Pasados los 10 segundos parece un robo, y la persona tiene que volver a entrar. Es una molestia y no una falla de seguridad. Entregar un token nuevo en ese caso también se lo entregaría a quien lo robó.

### El historial: copiar o guardar versiones

El historial tiene que mostrar lo que la persona vio, aunque después se corrija la pregunta.

| Opción | A favor | En contra |
|---|---|---|
| Copiar el texto en cada intento | Es fácil de leer: está todo en un lugar. Editar una pregunta es cambiar una fila | El mismo texto se repite en cada intento: hoy, unos 3 KB en promedio y 7 KB en Programación. El nivel cargado después no llega a los intentos viejos. Para contar las más falladas hay que saber igual qué pregunta era |
| **Guardar versiones de la pregunta** (elegida) | El intento guarda solo un número. El nivel se completa una vez para todos. Queda qué cambió. La base puede impedir que se cambie un texto | Son más tablas, y para mostrar un intento hay que juntarlas |

El espacio no decide: 3 KB es poco. Decide que con versiones la base puede cuidar el texto, con dos frenos. El usuario del programa **no tiene permiso** para cambiar ni borrar textos, y la clave foránea impide borrar un enunciado que alguien vio.

**Lo que no frena:** agregar una opción a una versión vieja, o cambiar un nivel ya cargado. El programa necesita esos permisos para crear versiones y completar niveles.

**La regla para editar:** completar algo vacío no crea versión; cambiar algo que ya tenía valor, sí. Quien estaba respondiendo termina con la versión que empezó.

### Fechas

- **Se guardan en UTC, con `DATETIME(6)`.** El otro tipo, `TIMESTAMP`, [cambia el valor según la zona de cada conexión y termina en 2038](https://dev.mysql.com/doc/refman/9.7/en/datetime.html).
- **Las pone el programa**, no la base. Así se pueden probar, y no dependen de cómo esté configurado MySQL. El programa tiene que correr en UTC: se configura y se prueba en la segunda parte.
- **El día se corta en Argentina.** Nada de la etapa 2 corta por día: los plazos son una cantidad exacta de tiempo. Cuando haga falta, por ejemplo en las rachas (COMU-3), el programa calcula cuándo empieza y termina ese día con `America/Argentina/Buenos_Aires` y busca entre esas dos horas. Ejemplo: el 26 de diciembre en Argentina va de las 03:00 UTC del 26 a las 03:00 UTC del 27. No se guarda una fecha argentina: serían dos datos para lo mismo.
- **La fecha de nacimiento es un día, no un momento.** No tiene hora ni zona: no se pasa a UTC, porque podría cambiar de día.

## 7. Bases, permisos y migraciones

Hay **una base por módulo, con un usuario por módulo**, y las migraciones se hacen con Flyway. Las opciones y sus riesgos están en la [decisión](decisiones/2026-12-26-una-base-por-modulo.md). Antes de escribir las migraciones hay que probarlo desde Java.

Hoy [`infra/local`](../infra/local/README.md) crea una sola base, `infotest`, y un usuario. Hay que cambiarlo antes de la primera migración.

### Permisos

| Usuario | Qué puede hacer |
|---|---|
| `infotest_identidad` | En `cuenta_externa`, `codigo_respaldo` y `aviso_pendiente`: leer, agregar y borrar. En las demás de su base, también cambiar. En `cuenta`, solo las columnas de abajo |
| `infotest_aprendizaje` | Leer y agregar en toda su base. Cambiar, solo `nivel`, `terminado_en`, `nota` y `letra_elegida`. Borrar, nada |
| `infotest_migraciones` | Crear y cambiar tablas en las dos, y dar los permisos de arriba. No lo usan las funciones del sitio |

En `cuenta`, los permisos van por columna:

- **Agregar:** `nombre_usuario`, `email`, `contrasena_hash`, `estado`, `verificar_antes_de`, `clave_registro` y `creada_en`.
- **Cambiar:** `nombre_usuario`, `email`, `contrasena_hash`, `estado`, `verificar_antes_de`, `borrar_desde`, `suspendida` y `clave_registro`.
- **`rol` no está en ninguna de las dos.**

**En Java,** cada columna se manda solo donde está permitida. Si no, la base rechaza todo el pedido, aunque el valor sea el mismo o esté vacío: `rol`, nunca; `suspendida` y `borrar_desde`, no al agregar; `creada_en`, no al cambiar.

Esto impide volverse administradora. No impide cambiarle la contraseña a la que ya existe: el programa necesita cambiar contraseñas. De eso cuidan el código y el segundo paso.

Cada tabla nueva da sus permisos en la misma migración. Si falta uno, el programa falla en la primera prueba: es mejor que tener de más.

### Lo que tiene que llevar la migración

Con las tablas de las secciones 3 y 4 y esta lista se puede escribir la migración. Los nombres dicen qué son: `uk_` es única, `ix_` índice, `ck_` control y `fk_` clave foránea.

**Letras:** `utf8mb4`. Cada columna compara de una de estas tres formas:

| Forma | Qué hace | Columnas |
|---|---|---|
| `utf8mb4_0900_ai_ci`, la de toda la base | No distingue mayúsculas ni acentos | `nombre`, `apellido`, `enunciado` y `texto` |
| `utf8mb4_0900_as_ci` | No distingue mayúsculas; acentos, sí | `nombre_usuario`, `cuenta.email`, `codigo.email_nuevo` y `aviso_pendiente.email_anterior` |
| `ascii_bin`, con letras `ascii` | Exacta | Las demás de texto: `contrasena_hash`, `estado`, `rol`, `fin`, `accion`, `proveedor`, `cuenta_externa.identificador`, `sexo`, `telefono`, `tipo`, `codigo` en Aprendizaje, `nivel`, `idioma`, `letra` y `letra_elegida` |

**Valores por defecto:** `rol` es `COMUN`, `suspendida` es falso y `ultimo_periodo_usado` es 0. El `id` lo numera la base (`AUTO_INCREMENT`) en `cuenta`, `sesion`, `aviso_pendiente`, `cuestionario`, `pregunta`, `pregunta_version` e `intento`. Nada más tiene valor por defecto.

**Claves foráneas de Identidad.** Solo `fk_codigo_cuenta` borra en cadena (`ON DELETE CASCADE`): una cuenta sin verificar tiene su código y nada más. Si falta una regla así, la limpieza de las vencidas falla. Las otras frenan el borrado de la cuenta, a propósito, para proteger una cuenta en uso: `fk_sesion_cuenta`, `fk_cuenta_externa_cuenta`, `fk_segundo_paso_cuenta`, `fk_codigo_respaldo_cuenta`, `fk_perfil_cuenta`, `fk_aviso_pendiente_cuenta` y `fk_pedido_borrado_cuenta`.

**Claves foráneas de Aprendizaje.** Ninguna borra en cadena: `fk_cuestionario_texto_cuestionario`, `fk_pregunta_cuestionario`, `fk_pregunta_version_pregunta`, `fk_pregunta_texto_version`, `fk_opcion_version`, `fk_opcion_texto_opcion`, `fk_respuesta_correcta_opcion`, `fk_intento_cuestionario`, `fk_intento_pregunta_intento`, `fk_intento_pregunta_texto` y `fk_intento_pregunta_opcion`.

**Únicas e índices:**

| Tabla | Únicas | Índices |
|---|---|---|
| `cuenta` | `uk_cuenta_nombre_usuario`, `uk_cuenta_email` | `ix_cuenta_verificar_antes_de`, `ix_cuenta_borrar_desde` |
| `sesion` | `uk_sesion_identificador` | `ix_sesion_cuenta`, `ix_sesion_vence_en` |
| `codigo` | | `ix_codigo_vence_en` |
| `limite_intentos` | | `ix_limite_intentos_vence_en` |
| `cuenta_externa` | `uk_cuenta_externa_cuenta` | |
| `pedido_borrado` | `uk_pedido_borrado_codigo` | |
| `aviso_pendiente` | | `ix_aviso_pendiente_cuenta` |
| `cuestionario` | `uk_cuestionario_codigo` | |
| `pregunta` | `uk_pregunta_codigo`, `uk_pregunta_numero` | |
| `pregunta_version` | `uk_pregunta_version_numero` | |
| `respuesta_correcta` | | `ix_respuesta_correcta_opcion` |
| `intento` | `uk_intento_inicio` | `ix_intento_historial`, `ix_intento_cuestionario` |
| `intento_pregunta` | `uk_intento_pregunta_version` | `ix_intento_pregunta_texto`, `ix_intento_pregunta_opcion` |

**Controles.** "Si y solo si" quiere decir que las dos cosas pasan juntas o no pasa ninguna.

| Control | Qué exige |
|---|---|
| `ck_cuenta_datos` | `ACTIVA` y `DESACTIVADA`: con usuario y email. `SIN_VERIFICAR` y `BORRANDO`: con email, y sin usuario, contraseña ni `clave_registro`. `ELIMINADA`: sin ninguno de los cuatro. Otro estado se rechaza |
| `ck_cuenta_vencimiento` | `verificar_antes_de` tiene fecha si y solo si está `SIN_VERIFICAR` |
| `ck_cuenta_borrado` | `borrar_desde` tiene fecha si y solo si está `DESACTIVADA`, `BORRANDO` o `ELIMINADA` |
| `ck_cuenta_rol` | `COMUN` o `ADMINISTRADORA` |
| `ck_cuenta_nombre` | El usuario no está vacío y tiene solo `A-Z`, `a-z`, `0-9`, `ÁÉÍÓÚÜÑáéíóúüñ`, punto, guion bajo y guion. La migración se guarda y se lee en UTF-8 |
| `ck_cuenta_email`, `ck_codigo_email`, `ck_aviso_pendiente_email` | Algo antes y después de la arroba, y sin espacios, tabuladores, saltos de línea ni caracteres invisibles. Conviene buscar esos caracteres: exigir una forma con `^` y `$` puede dejar pasar un salto de línea al final |
| `ck_codigo_fin` | `VERIFICAR_EMAIL`, `RECUPERAR_CONTRASENA` o `CAMBIAR_EMAIL` |
| `ck_codigo_email_nuevo` | Hay `email_nuevo` si y solo si el fin es `CAMBIAR_EMAIL` |
| `ck_cuenta_externa_proveedor` | `GOOGLE` o `GITHUB` |
| `ck_segundo_paso_clave` | Al menos una de las dos claves |
| `ck_perfil_vacios` | Nombre, apellido y teléfono, si están, tienen algo más que espacios comunes |
| `ck_perfil_sexo` | `FEMENINO`, `MASCULINO`, `OTRO` o `PREFIERO_NO_DECIR`, o vacío |
| `ck_aviso_pendiente_tipo` | `BORRADO_PEDIDO`, `EMAIL_CAMBIADO`, `CONTRASENA_CAMBIADA`, `SEGUNDO_PASO_CAMBIADO` o `REGISTRO_CON_EMAIL_EN_USO` |
| `ck_aviso_pendiente_email_anterior` | Hay `email_anterior` si y solo si el tipo es `EMAIL_CAMBIADO` |
| `ck_cuestionario_texto_idioma`, `ck_pregunta_texto_idioma`, `ck_opcion_texto_idioma` | `es` o `en` |
| `ck_pregunta_version_nivel` | `FACIL`, `MEDIA` o `DIFICIL`, o vacío |
| `ck_opcion_letra` | `a`, `b`, `c` o `d` |
| `ck_intento_terminado` | Hay nota si y solo si hay fecha de fin |
| `ck_intento_fechas` | No termina antes de empezar |

`intento` no tiene idioma: está en cada pregunta mostrada, y lo cuida su clave foránea.

## 8. Lo que tiene que cuidar cada tarea

La base no alcanza para todo. Esto queda para el código y las pruebas de cada tarea:

| Tarea | Qué tiene que cuidar |
|---|---|
| MONO-5 | Solo una cuenta `ACTIVA` y sin suspender tiene sesión. El `identificador` de la sesión no sale de la cookie ni va a los logs. Quien pierde la carrera al renovar vuelve a leer la fila [fuera de su transacción](#dos-pestañas-a-la-vez). Al entrar, recordar lo que falta del perfil |
| MONO-5 | Entre la contraseña y el segundo paso, dar un token que sirva solo para terminar de entrar |
| MONO-5 | Reservar nombres de usuario como `admin` o `soporte`, y poner un largo mínimo. La base no frena ninguna de las dos cosas |
| MONO-5, MONO-6 | El intento fallido y el cierre de una sesión robada quedan guardados aunque el pedido se rechace. Van en otra transacción: en la misma, al rechazar se desharían |
| MONO-6 | Las variantes de un email que la base toma como iguales comparten un contador. Primero se busca la cuenta y se cuenta por su número; por el email escrito, solo si no hay ninguna. Si no, cambiando mayúsculas se pisa sin fin el código de otra persona y se llena su buzón. El límite se comprueba antes de cambiar el email y el código, y la respuesta es la misma haya o no una cuenta |
| MONO-6 | Que los intentos ajenos no dejen afuera a la dueña de la cuenta: esperar cada vez más, sin bloquear para siempre, y contar aparte la recuperación de la contraseña. Al llegar al límite no se crea otro código, así nadie pisa el que la dueña está usando. El aviso de que alguien quiso registrarse con un email en uso también tiene límite por destino |
| MONO-7 | A qué dirección va el código. Para `CAMBIAR_EMAIL`, a `codigo.email_nuevo`. Para los demás, a `cuenta.email`, y no al que se escribió en el formulario: la base los toma como iguales, pero pueden no ser el mismo buzón. En el registro, antes se [reemplaza el guardado](#el-registro) |
| MONO-7 | Comprobar el código antes de decir si el usuario está ocupado, y contar cada prueba. Si no, cualquiera averigua usuarios sin tener un código. Si el código no sirve, antes de rechazar hay que mirar si la `clave_registro` es la misma: en un [envío repetido](#el-registro) el código ya se borró, y corresponde la misma respuesta |
| MONO-7 | Limpiar las cuentas vencidas de a una, cada una en su transacción: si una se traba, las demás se borran igual |
| MONO-7 | En el [segundo envío del registro](#el-registro), quien cambia 0 filas también vuelve a leer fuera de su transacción |
| MONO-8 | Activar la fila `SIN_VERIFICAR` solo si el proveedor dice que ese email está verificado, y, en la misma transacción, reemplazar su email por ese y borrar su código. Unir por `sub` de Google e `id` de GitHub, y solo con el email verificado de los dos lados |
| MONO-8 | No separar la última cuenta de Google o GitHub si no hay contraseña: la persona se quedaría sin forma de entrar. Quien recupera la contraseña ve qué cuentas están unidas y puede separarlas, por si las unió otra persona |
| MONO-8 | La cookie de espera va cifrada con un método que detecte cambios. Adentro de lo cifrado lleva cuándo vence, y sirve para un solo fin. Lleva `HttpOnly`, `Secure` y `SameSite`. Al terminar, volver a mirar el estado de la cuenta: pudo cambiar durante la espera |
| MONO-9 | Que cada versión tenga una correcta y todas sus opciones en cada idioma. Que las preguntas del intento sean de ese cuestionario. No agregar opciones a una versión vieja |
| MONO-10 | No cambiar un intento terminado |
| MONO-12 | Al cambiar el email, anular los demás códigos: uno de recuperación mandado al email anterior seguiría sirviendo. La descarga sale de la sesión, sin recibir un número de cuenta, y no se entrega a una cuenta suspendida. No dejarla en un archivo temporal ni en los logs, y pedirle al navegador que no la guarde en su caché. Si falta una parte, decirlo. Vaciar todas las tablas de la sección 5 |
| MONO-7, MONO-12 | Cada vez que cambia la contraseña, al recuperarla o desde el perfil, guardar el aviso `CONTRASENA_CAMBIADA` en la misma transacción. El email no lleva la contraseña |
| MONO-12 | Borrar los códigos al desactivar la cuenta, y volver a borrar los avisos al pasar a `ELIMINADA` |
| MONO-12 | Un dato del perfil que solo tiene tabuladores, saltos de línea o espacios especiales no cuenta como completo: se guarda como `NULL`. El control de la base frena solo los espacios comunes |
| MONO-12 | Rechazar una fecha de nacimiento futura. Un control de la base no puede mirar qué día es hoy |
| MONO-12 | No descartar `EMAIL_CAMBIADO` si hay otros avisos pendientes: puede ser el único que llegue a la dirección anterior |
| MONO-12 | El aviso que va a la dirección anterior no dice la nueva ni el usuario |
| COMU-7 | Si el teléfono cambia, deja de estar comprobado. Suma dónde guardarlo |
| WEB-10 | Qué se hace si la fecha de nacimiento dice que es menor de edad |
| ADMIN-3 | Qué datos del perfil puede ver la administradora |
| WEB-12 | La página de privacidad nombra los datos del perfil y para qué se usan, y dice que el rol, la suspensión y la fecha de registro quedan junto al número después de borrar la cuenta |
| MONO-13 | El error de clave repetida de MySQL trae el email escrito adentro. No puede llegar a los logs ni a la respuesta |
| MONO-19 | Cómo recupera su cuenta quien pierde el celular y los códigos de respaldo [sigue sin definirse](modelo-de-amenazas.md#6-decisiones-tomadas). Puede sumar tablas |
| MONO-19 | Una clave distinta para cada uso: cifrar el segundo paso, los hashes de los códigos, los de los límites y la cookie de espera. Se guardan fuera de la base y de sus copias. Definir qué pasa si se pierde una. Sin la del segundo paso, los códigos de la aplicación dejan de servir en todas las cuentas. Los de respaldo siguen sirviendo, porque su hash no usa clave |
| ADMIN-1 | Crear a la administradora por fuera del sitio, con otro usuario de la base |
| FINAL-4 | Al restaurar una copia, frenar primero la tarea de borrado: en la copia, una cuenta que ya se recuperó puede figurar como desactivada. Después, repetir los borrados que la copia no conoce. Su lista tiene que estar guardada fuera de la copia |
| FINAL-4 | Restaurar las dos bases del mismo momento. Si no, puede haber intentos de una cuenta que en la otra copia no existe, y ese número se le puede dar después a otra persona |

## 9. Qué se comprobó

El 2027-01-01, en un MySQL 9.7.4.1 descartable en Docker, con órdenes en SQL. Las tablas se crearon con el usuario de migraciones, sin Flyway. Una versión anterior, del 2026-12-26, sí la creó Flyway 12.11.0, la que [trae definida Spring Boot 4.2.1](https://repo.maven.apache.org/maven2/org/springframework/boot/spring-boot-dependencies/4.2.1/spring-boot-dependencies-4.2.1.pom). Pasaron las 171 pruebas:

- **Unicidad:** frena email y usuario repetidos con otra mayúscula, y el email de una cuenta desactivada. Dejó entrar `pena` y `peña`. Al eliminar una cuenta, el email vuelve a estar libre y la cuenta nueva tiene otro número.
- **Letras del usuario:** frenó ocho nombres, entre ellos el vacío, uno con espacio, uno con un emoji y uno con la `а` rusa.
- **Datos de cada estado:** frena una cuenta sin verificar con usuario, contraseña o `clave_registro`, y una en borrado o eliminada con datos de más. También una activa con fecha de borrado y una desactivada sin fecha.
- **Permisos por columna:** el usuario de Identidad no pudo escribir `rol`, ni mandar `suspendida` o `borrar_desde` al agregar, ni `creada_en` al cambiar.
- **Registro:** un email que alguien empezó a registrar se pudo activar como si llegara de Google, en la misma fila y sin el código anterior.
- **A la vez, desde dos conexiones:** de dos envíos finales del mismo registro vale uno, y el otro reconoce su clave. De dos usos del mismo código de email, de respaldo o de la aplicación, vale uno. De dos renovaciones con el mismo token, una; la que pierde ve la fila vieja adentro de su transacción y la nueva afuera. De dos envíos del mismo cuestionario, uno. Entre recuperar y borrar una cuenta, gana una.
- **Borrado de filas:** una cuenta sin verificar vencida se borra con su código. Una cuenta con sesión, segundo paso, código de respaldo, Google o GitHub, perfil o aviso no se deja borrar.
- **Perfil y avisos:** entran los cuatro valores de `sexo` y los cinco tipos de aviso. Frena un valor que no está en la lista y un dato en blanco.
- **Contenido:** entran las 164 preguntas y sus 507 opciones. Corregir una pregunta y sumarle el inglés no cambió un intento anterior.
- **Separación:** el usuario de Aprendizaje no pudo leer cuentas, ni el de Identidad intentos.
- **Índices:** MySQL usó el esperado en siete de las consultas de esta página.

**Las pruebas también se prueban:** se quita o se afloja un control por vez, y tiene que fallar su prueba. Se hizo en tres vueltas. Las dos primeras fueron sobre versiones anteriores de las tablas:

| Vuelta | Qué se rompió | Falló su prueba | MySQL no lo dejó quitar | Nadie lo notó |
|---|---|---|---|---|
| Las primeras tablas | 92 | 85 | 7 | 0 |
| Lo nuevo o cambiado el 2026-12-27 | 45 | 44 | 1 | 0 |
| Lo nuevo o cambiado el 2027-01-01 | 5 | 5 | 0 | 0 |
| **Total** | **142** | **134** | **8** | **0** |

El que no dejó quitar en la segunda vuelta es el índice de `aviso_pendiente`: MySQL lo pide para su clave foránea.

**No se comprobó:** nada desde Java, la velocidad con muchos datos, Flyway con esta versión de las tablas, el cifrado del segundo paso, el vencimiento de 7 días del registro de cambios, el reemplazo del email al repetir el registro o al entrar con Google o GitHub, el envío de los avisos, la descarga, ni el borrado completo de una cuenta. Los últimos cuatro son código de MONO-7, MONO-8 y MONO-12.

## 10. Falta definir

Una sola decisión abierta puede sumar tablas: cómo recupera su cuenta quien pierde el celular y los códigos de respaldo. Se define [antes de MONO-19](modelo-de-amenazas.md#6-decisiones-tomadas). Lo demás se define en su tarea y no cambia las tablas.

El **formato del teléfono** se define en MONO-12, y tiene que servir para mandar el SMS de COMU-7.

**El plazo máximo de un aviso de seguridad** se fija en MONO-7, la primera tarea que los guarda, y vale también en MONO-12 y MONO-19. Se recomiendan 3 días, lo mismo que se [propone para el último email de un borrado](modulos.md#falta-definir). Sin un máximo, el email anterior de una persona podría quedar guardado de más.

**Lo que este modelo no fija,** porque se confirma en su tarea: el largo mínimo de la contraseña y el del usuario, qué nombres se reservan y cuánto dura la sesión (MONO-5), cuánto tarda en vencer una cuenta sin verificar (MONO-7) y la regla de la nota (MONO-9). Son valores del programa: cambiarlos no cambia las tablas.

[Volver a docs](README.md)
