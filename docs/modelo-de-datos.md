# Modelo de datos

> **Estado: propuesto.** Es el diseño de las tablas del backend nuevo. En el repo todavía no hay ninguna: las crea la segunda parte de MONO-4. El diseño se probó en una base descartable: ver [Qué se comprobó](#8-qué-se-comprobó).

Una **tabla** es como una planilla: cada fila es un registro, por ejemplo una cuenta, y cada columna es un dato. Esta página dice qué tablas hacen falta, qué guarda cada una y qué errores frena la base por su cuenta, aunque el programa se equivoque.

1. [Qué entra y qué no](#1-qué-entra-y-qué-no)
2. [Cómo leer esta página](#2-cómo-leer-esta-página)
3. [Identidad](#3-identidad)
4. [Aprendizaje](#4-aprendizaje)
5. [Datos personales y borrado](#5-datos-personales-y-borrado)
6. [Cómo se resuelve cada caso](#6-cómo-se-resuelve-cada-caso)
7. [Bases, permisos y migraciones](#7-bases-permisos-y-migraciones)
8. [Qué se comprobó](#8-qué-se-comprobó)
9. [Falta definir](#9-falta-definir)

Los códigos como `MONO-5` son tareas del plan del proyecto. Quién es dueño de cada dato está en [Módulos del backend](modulos.md).

## 1. Qué entra y qué no

Solo lo que se construye en la etapa 2. Una tabla nueva se agrega después con otra migración, que es un archivo con el paso exacto para cambiar la base.

| Módulo | Tablas ahora | Por qué |
|---|---|---|
| Identidad | 9 | Registro, ingreso, códigos, segundo paso y borrado de la cuenta |
| Aprendizaje | 10 | Cuestionarios, preguntas e intentos |
| Notificaciones | Ninguna | En la etapa 2 solo manda emails. Sin tabla, un código nunca queda guardado a la vista. A cambio, si el programa se apaga justo antes de mandarlo, ese email se pierde: la persona pide otro. El último email de un borrado se reintenta mirando `pedido_borrado`. Los envíos guardados llegan con MICRO-5 |
| Administración | Ninguna | Aparece en la etapa 5 |
| Comunidad | Ninguna | Aparece en la etapa 8 |

**Quedan para su tarea, en estos dos módulos:** material de estudio y temas (la primera tarea que los muestre), explicación de cada pregunta (APREN-1, APREN-2), consentimientos y textos legales (WEB-10, WEB-12), celular (COMU-7), alias (COMU-6) y qué hacer con los mensajes al borrar la cuenta (COMU-8).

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
| `MEDIUMBLOB` | Un archivo de hasta 16 MB | La descarga de datos |
| `DATETIME(6)` | Fecha y hora con microsegundos | Todas las fechas, siempre en UTC |
| `DECIMAL(5,2)` | Número con dos decimales, sin redondeos raros | La nota |
| `BOOLEAN` | Sí o no | Cuenta suspendida |

**UTC** es la hora de referencia mundial. Argentina está tres horas atrás.

**Un hash** es un cálculo que no se puede deshacer. Permite comprobar un dato sin guardarlo.

## 3. Identidad

```mermaid
---
title: Identidad (propuesto)
---
erDiagram
    cuenta ||--o{ sesion : "abre"
    cuenta ||--o{ codigo : "recibe"
    cuenta ||--o{ cuenta_externa : "une"
    cuenta ||--o| segundo_paso : "configura"
    cuenta ||--o{ codigo_respaldo : "guarda"
    cuenta ||--o| pedido_borrado : "pide"
    cuenta ||--o| descarga : "pide"
    cuenta {
        bigint id PK
        varchar(30) nombre_usuario UK
        varchar(254) email UK
        varchar(255) contrasena_hash
        varchar(20) estado
        datetime(6) verificar_antes_de
        boolean suspendida
        varchar(20) rol
        varchar(40) avatar
        char(2) idioma
        binary(16) clave_registro UK
        datetime(6) creada_en
    }
    sesion {
        bigint id PK
        bigint cuenta_id FK
        binary(16) identificador UK
        binary(32) token_hash
        datetime(6) creada_en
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
        datetime(6) unida_en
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
        datetime(6) borrar_desde
        datetime(6) terminado_en
        binary(32) codigo_soporte_hash UK
    }
    descarga {
        bigint cuenta_id PK, FK
        mediumblob archivo
        datetime(6) pedida_en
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

Una fila por persona. La fila no se borra nunca si la cuenta llegó a verificarse: al eliminarla se vacían sus datos y queda el número. **Tareas:** MONO-5, MONO-7, MONO-11 y MONO-12.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `id` | `BIGINT` | No | Número de cuenta. Lo pone la base y no se reutiliza |
| `nombre_usuario` | `VARCHAR(30)` | Sí | Vacío solo al borrar la cuenta |
| `email` | `VARCHAR(254)` | Sí | Vacío solo al borrar la cuenta |
| `contrasena_hash` | `VARCHAR(255)` | Sí | Vacío si la cuenta nació con Google o GitHub |
| `estado` | `VARCHAR(20)` | No | Uno de los cinco de abajo |
| `verificar_antes_de` | `DATETIME(6)` | Sí | Cuándo vence si no verifica el email |
| `suspendida` | `BOOLEAN` | No | Va aparte del estado: una cuenta suspendida sigue siendo activa o desactivada |
| `rol` | `VARCHAR(20)` | No | `COMUN` o `ADMINISTRADORA`. MONO-5 lo necesita: la sesión de la administradora dura menos |
| `avatar` | `VARCHAR(40)` | Sí | Nombre del avatar elegido. Vacío: todavía no eligió |
| `idioma` | `CHAR(2)` | Sí | `es` o `en`. Vacío: todavía no eligió |
| `clave_registro` | `BINARY(16)` | Sí | Clave al azar de ese envío del formulario. Se vacía al verificar el email |
| `creada_en` | `DATETIME(6)` | No | Cuándo se registró |

| Estado | Qué significa | Sigue |
|---|---|---|
| `SIN_VERIFICAR` | Se registró y no puso el código del email | `ACTIVA`, o se borra la fila al vencer |
| `ACTIVA` | Puede usarse | `DESACTIVADA` |
| `DESACTIVADA` | Pidió eliminarla. Se recupera entrando | `ACTIVA` o `BORRANDO` |
| `BORRANDO` | Pasaron los 30 días. Ya no se recupera. Queda solo el email, hasta mandar el último mensaje | `ELIMINADA` |
| `ELIMINADA` | Queda el número, sin datos personales | Nada |

- **Únicas:** `nombre_usuario`, `email` y `clave_registro`. También sirven para buscar la cuenta al entrar.
- **Controles:** estado, rol e idioma de la lista; `SIN_VERIFICAR` siempre con vencimiento, y los demás sin él; sin espacios en el email ni en las puntas del nombre; y con nombre y email mientras se use, o sin ninguno de los dos, ni contraseña, si está `ELIMINADA`.
- **Índice** `verificar_antes_de`: "cuentas sin verificar que ya vencieron", para limpiarlas.

### `sesion`

Una fila por cada lugar donde la persona está adentro. Salir es borrar la fila. **Tarea:** MONO-5.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `id` | `BIGINT` | No | Número de la sesión. Es lo que nombra el token corto |
| `cuenta_id` | `BIGINT` | No | De quién es. FK a `cuenta` |
| `identificador` | `BINARY(16)` | No | Valor al azar que no cambia. Viaja solo en la cookie de renovación |
| `token_hash` | `BINARY(32)` | No | Hash del último token de renovación entregado |
| `creada_en` | `DATETIME(6)` | No | Cuándo entró |
| `renovada_en` | `DATETIME(6)` | No | Último uso, para cerrar la de la administradora si no la usa |
| `vence_en` | `DATETIME(6)` | No | Cuándo hay que volver a entrar. El plazo lo pone el programa, y renovar no lo mueve |

- **Única:** `identificador`, para encontrarla al renovar.
- **Índices:** `cuenta_id`, "todas las sesiones de una cuenta", para cerrarlas al suspender o cambiar la contraseña. `vence_en`, "sesiones vencidas", para limpiarlas.

### `codigo`

El código que se manda por email. Hay uno vivo por cuenta y por fin: pedir otro pisa el anterior. **Tareas:** MONO-7 y MONO-12.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `cuenta_id` | `BIGINT` | No | De quién es. FK a `cuenta` |
| `fin` | `VARCHAR(30)` | No | `VERIFICAR_EMAIL`, `RECUPERAR_CONTRASENA` o `CAMBIAR_EMAIL` |
| `codigo_hash` | `BINARY(32)` | No | Hash del código, hecho con una clave del servidor |
| `email_nuevo` | `VARCHAR(254)` | Sí | Solo al cambiar el email, hasta confirmarlo |
| `vence_en` | `DATETIME(6)` | No | Hasta cuándo sirve |

- **PK:** `cuenta_id` y `fin`.
- **Controles:** el fin está en la lista, y `email_nuevo` está solo si el fin es cambiar el email.
- **Índice** `vence_en`: "códigos vencidos", para limpiarlos.

### `limite_intentos`

Cuenta los intentos repetidos: de entrar, de registrarse, de pedir códigos y de acertarlos. **Tareas:** MONO-6, MONO-7 y MONO-19.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `accion` | `VARCHAR(40)` | No | Qué se intenta y contra qué se cuenta, por ejemplo entrar, por origen |
| `clave` | `BINARY(32)` | No | Hash, con una clave del servidor, del email, de la cuenta o de la dirección de red. Así no quedan a la vista |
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
| `identificador` | `VARCHAR(255)` | No | El identificador fijo que da el proveedor, no el email |
| `cuenta_id` | `BIGINT` | No | A qué cuenta entra. FK a `cuenta` |
| `unida_en` | `DATETIME(6)` | No | Cuándo se unió |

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

### `codigo_respaldo`

Los códigos para entrar sin el celular. Usar uno es borrar su fila. **Tarea:** MONO-19.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `cuenta_id` | `BIGINT` | No | De quién es. FK a `cuenta` |
| `codigo_hash` | `BINARY(32)` | No | Hash del código, hecho con una clave del servidor |

- **PK:** las dos columnas.

### `pedido_borrado`

El pedido de eliminar la cuenta. Si la persona la recupera, la fila se borra. **Tarea:** MONO-12.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `cuenta_id` | `BIGINT` | No | Qué cuenta. PK y FK a `cuenta` |
| `pedido_en` | `DATETIME(6)` | No | Cuándo lo pidió |
| `borrar_desde` | `DATETIME(6)` | No | Desde cuándo se borra |
| `terminado_en` | `DATETIME(6)` | Sí | Cuándo se completó. Vacío: falta algo |
| `codigo_soporte_hash` | `BINARY(32)` | Sí | Hash del código para pedir soporte. Se crea al mandar el último email |

- **PK:** un solo pedido por cuenta. El estado es el de la cuenta: no se guarda dos veces.
- **Única:** `codigo_soporte_hash`, para "encontrar la cuenta de este código".
- **Índice** `terminado_en` y `borrar_desde`: "borrados que ya tocan y no terminaron".

### `descarga`

El archivo con los datos de la persona. **Tarea:** MONO-12.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `cuenta_id` | `BIGINT` | No | De quién es. PK y FK a `cuenta` |
| `archivo` | `MEDIUMBLOB` | No | El archivo |
| `pedida_en` | `DATETIME(6)` | No | Cuándo se pidió |
| `vence_en` | `DATETIME(6)` | No | Cuándo se borra |

- **PK:** una por cuenta. No tiene un número propio: el programa entrega "la de tu sesión", y no hay un número para cambiar y ver la de otra persona.
- **Índice** `vence_en`: "archivos vencidos", para borrarlos.

## 4. Aprendizaje

Una pregunta tiene **versiones**. Corregir un texto agrega una versión; la anterior queda como estaba.

```mermaid
---
title: Aprendizaje (propuesto)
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
    pregunta_version ||--o{ intento_pregunta : "aparece"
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
        datetime(6) creada_en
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
        char(2) idioma
        binary(16) clave_inicio
        datetime(6) empezado_en
        datetime(6) terminado_en
        decimal(5,2) nota
    }
    intento_pregunta {
        bigint intento_id PK, FK
        smallint orden PK
        bigint version_id FK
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
| `creada_en` | `DATETIME(6)` | No | Cuándo se creó |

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
| `idioma` | `CHAR(2)` | No | En cuál lo respondió, para mostrarlo igual después |
| `clave_inicio` | `BINARY(16)` | No | Clave al azar del pedido de empezar |
| `empezado_en` | `DATETIME(6)` | No | Lo pone el servidor |
| `terminado_en` | `DATETIME(6)` | Sí | Vacío mientras se responde |
| `nota` | `DECIMAL(5,2)` | Sí | Se guarda para que no cambie si cambia la regla. El tipo admite de 0 a 10 o de 0 a 100: no fija cuál |

- **Única:** `cuenta_id` y `clave_inicio`: tocar dos veces "Empezar" no crea dos intentos.
- **Controles:** hay nota solo si terminó, y no termina antes de empezar.
- **Índices:** `cuenta_id` y `terminado_en`, "el historial de esta cuenta, de lo más nuevo a lo más viejo". `cuestionario_id`, que MySQL pide para la FK.

El tiempo, los aciertos, los errores y el resumen por nivel no se guardan: se calculan con estas tablas, que no cambian.

### `intento_pregunta`

Qué preguntas le tocaron y qué eligió. Se llena al empezar, con la versión de ese momento.

| Columna | Tipo | ¿Vacío? | Qué guarda |
|---|---|---|---|
| `intento_id` | `BIGINT` | No | FK a `intento` |
| `orden` | `SMALLINT` | No | En qué lugar apareció. PK junto con la anterior |
| `version_id` | `BIGINT` | No | FK a `pregunta_version` |
| `letra_elegida` | `CHAR(1)` | Sí | Vacía: no respondió |

- **Única:** `intento_id` y `version_id`: una pregunta no aparece dos veces.
- **FK:** `version_id` y `letra_elegida` a `opcion`: no se puede elegir una que no existe.
- **Índice** `version_id` y `letra_elegida`: lo pide MySQL para la FK. Es el mismo que va a usar "preguntas más falladas" (ADMIN-5).

## 5. Datos personales y borrado

Sigue el recorrido de [Borrar la cuenta](modulos.md#borrar-la-cuenta-y-descargar-los-datos). La fila de `cuenta` queda, así que las otras tablas no se vacían solas: el programa borra cada una.

| Dato | Qué pasa |
|---|---|
| `sesion`, `descarga` | Se borran al empezar, cuando la cuenta se desactiva |
| `cuenta`: `nombre_usuario`, `contrasena_hash`, `clave_registro` | Se vacían a los 30 días |
| `codigo`, con el `email_nuevo` | Se borra a los 30 días, o antes, al vencer |
| `segundo_paso`, `codigo_respaldo`, `cuenta_externa` | Se borran a los 30 días. Hasta ahí hacen falta para recuperar la cuenta entrando |
| `cuenta.email` | Se vacía después del último email |
| `limite_intentos` | No tiene el dato a la vista. Se borra solo al vencer |
| `cuenta`: `avatar`, `idioma` | [Falta definir](modulos.md#falta-definir). Las columnas admiten las dos opciones |
| `cuenta`: `id`, `estado` | Quedan |
| `cuenta`: `rol`, `suspendida`, `creada_en` | Ninguna lista los nombra: ver [Falta definir](#9-falta-definir) |
| `pedido_borrado` | Queda: número, fechas y hash del código |
| `intento`, `intento_pregunta` | Quedan, unidos solo al número de cuenta |
| Contenido: cuestionarios y preguntas | No es de ninguna persona |

**Qué garantiza la base:** una cuenta no puede quedar `ELIMINADA` con nombre, email o contraseña.

**Qué no garantiza:** que se hayan vaciado las otras tablas. Eso lo tiene que comprobar una prueba de MONO-12 que busque en todas.

## 6. Cómo se resuelve cada caso

Varias soluciones usan la misma idea: **un cambio con condición**. El programa pide "borrá este código si todavía está" y la base contesta cuántas filas cambió. Si dos pedidos llegan a la vez, la base los atiende de a uno: el primero recibe 1 y el segundo, 0. Quien recibe 0 no sigue.

| Caso | Cómo se resuelve | Qué lo garantiza |
|---|---|---|
| Usuario y email únicos | `Ana@x` y `ana@x` son el mismo. En el usuario tampoco cuentan los acentos: `lucia` y `lucía` son el mismo. En el email sí, porque pueden ser dos buzones | Las dos claves únicas y cómo compara cada columna: `utf8mb4_0900_ai_ci` el usuario, `utf8mb4_0900_as_ci` el email |
| Email ocupado durante los 30 días, y libre después | La cuenta desactivada conserva su email. Al terminar se vacía, y puede haber muchas filas vacías | La misma clave única |
| Cuenta sin verificar que vence | Una tarea del programa borra las vencidas. El registro también borra la vencida que ocupe ese email o ese usuario, sin esperar a la tarea | El control exige el vencimiento. Que se borre lo hace el programa |
| Contraseña | Hash lento, hecho para contraseñas. Cuál se elige en MONO-5 | Lo hace el programa: la base no puede saber si un texto es un hash |
| Códigos cortos | Un código de pocos números se adivina aunque tenga hash. Por eso el hash usa una clave del servidor que no está en la base | Sin esa clave, una copia de la base no alcanza |
| Código de un solo uso | Usarlo es borrarlo, con condición | Un segundo pedido borra 0 filas |
| Pedir otro código no reinicia los intentos | Se cuentan en otra tabla | `codigo` y `limite_intentos` son independientes |
| Mismo código de la aplicación dos veces | Se acepta solo si su período es mayor que el último usado. [El estándar pide no aceptarlo dos veces](https://www.rfc-editor.org/rfc/rfc6238) | Cambio con condición en `segundo_paso` |
| Sesión robada | Cada renovación cambia el token. Si llega el `identificador` correcto con un token viejo, alguien tiene una copia: se borra la sesión y quedan afuera las dos partes | Cambio con condición sobre `token_hash` |
| Cortar en el momento | Cada pedido comprueba que la sesión exista y que la cuenta esté activa y sin suspender | Lo hace el programa. La base lo resuelve por clave primaria |
| Recuperar la cuenta justo cuando empieza el borrado | Las dos cosas piden que siga `DESACTIVADA` | Gana una sola |
| Código de soporte | Largo y al azar. Con su hash se encuentra el número de cuenta. Si el último email falla, el reintento lleva un código nuevo: vale el del último enviado | Clave única. La cuenta `ELIMINADA` no tiene contraseña: no sirve para entrar |
| Registro repetido | El segundo envío trae la misma `clave_registro` y recibe la misma respuesta | Clave única |
| Intento puntuado dos veces | Se termina con la condición de que no esté terminado. La nota y las respuestas se guardan juntas o no se guarda nada | Un segundo envío cambia 0 filas, también a la vez |
| Nivel que falta | Se completa en la versión que ya existe. Los intentos viejos lo muestran desde ese momento | La columna admite vacío. El programa solo puede cambiar esa columna |
| Inglés que llega después | Se agregan filas de texto con `en`. Si falta, se muestra en español | PK con el idioma. Que estén todas las opciones lo comprueba la carga |

**Dos pestañas a la vez.** Si las dos renuevan la sesión en el mismo segundo, la segunda parece un robo y se cierra. Lo tiene que resolver MONO-5, por ejemplo con una sola renovación por navegador.

### El historial: copiar o guardar versiones

El historial tiene que mostrar lo que la persona vio, aunque después se corrija la pregunta.

| Opción | A favor | En contra |
|---|---|---|
| Copiar el texto en cada intento | Es fácil de leer: está todo en un lugar. Editar una pregunta es cambiar una fila | El mismo texto se repite en cada intento: hoy, unos 3 KB en promedio y 7 KB en Programación. El nivel cargado después no llega a los intentos viejos. Para contar las más falladas hay que saber igual qué pregunta era |
| **Guardar versiones de la pregunta** (recomendada) | El intento guarda solo un número. El nivel se completa una vez para todos. Queda qué cambió y cuándo. La base puede impedir que se toque una versión | Son más tablas, y para mostrar un intento hay que juntarlas |

El espacio no decide: 3 KB es poco. Decide que con versiones la base puede garantizarlo, con dos frenos. El usuario del programa **no tiene permiso** para cambiar ni borrar textos, y la clave foránea impide borrar una versión que alguien respondió.

**La regla para editar:** completar algo vacío no crea versión; cambiar algo que ya tenía valor, sí. Quien estaba respondiendo termina con la versión que empezó.

### Fechas

- **Se guardan en UTC, con `DATETIME(6)`.** El otro tipo, `TIMESTAMP`, [cambia el valor según la zona de cada conexión y termina en 2038](https://dev.mysql.com/doc/refman/9.7/en/datetime.html).
- **Las pone el programa**, no la base. Así se pueden probar, y no dependen de cómo esté configurado MySQL. El programa tiene que correr en UTC: se configura y se prueba en la segunda parte.
- **El día se corta en Argentina.** Nada de la etapa 2 corta por día: los plazos son una cantidad exacta de tiempo. Cuando haga falta, por ejemplo en las rachas (COMU-3), el programa calcula cuándo empieza y termina ese día con `America/Argentina/Buenos_Aires` y busca entre esas dos horas. Ejemplo: el 26 de diciembre en Argentina va de las 03:00 UTC del 26 a las 03:00 UTC del 27. No se guarda una fecha argentina: serían dos datos para lo mismo.

## 7. Bases, permisos y migraciones

Se propone **una base por módulo, con un usuario por módulo**. Las opciones y sus riesgos están en la [decisión](decisiones/2026-12-26-una-base-por-modulo.md), que todavía falta aceptar.

| Usuario | Qué puede hacer |
|---|---|
| `infotest_identidad` | Leer y agregar en su base. Cambiar y borrar, solo en las tablas que lo necesitan |
| `infotest_aprendizaje` | Leer y agregar en la suya. Cambiar, solo `nivel`, `terminado_en`, `nota` y `letra_elegida`. Borrar, nada |
| `infotest_migraciones` | Crear y cambiar tablas en las dos, y dar los permisos de arriba. No lo usan las funciones del sitio |

Cada tabla nueva da sus permisos en la misma migración. Si falta uno, el programa falla en la primera prueba: es mejor que tener de más.

Hoy [`infra/local`](../infra/local/README.md) crea una sola base, `infotest`, y un usuario. Hay que cambiarlo antes de la primera migración.

## 8. Qué se comprobó

El 2026-12-26, con las tablas de esta página, en un MySQL 9.7.4.1 descartable en Docker. Las creó Flyway 12.11.0, la versión que [trae definida Spring Boot 4.2.1](https://repo.maven.apache.org/maven2/org/springframework/boot/spring-boot-dependencies/4.2.1/spring-boot-dependencies-4.2.1.pom).

- **Frena:** email y usuario repetidos con otra mayúscula, email de una cuenta desactivada, cuenta sin verificar sin vencimiento, cuenta eliminada con datos, dos respuestas correctas, una correcta o una elegida que no existe, y terminar sin nota.
- **A la vez, desde dos conexiones:** de dos registros iguales entra uno. De dos usos del mismo código de email, de respaldo o de la aplicación, vale uno. De dos renovaciones con el mismo token, una. De dos envíos del mismo cuestionario, uno.
- **Vuelve a estar libre** el email de una cuenta eliminada, y la nueva tiene otro número.
- **Entran** las 164 preguntas y sus 507 opciones. Corregir una no cambió un intento anterior.
- **Separación:** el usuario de Aprendizaje no pudo leer cuentas ni unir tablas de los dos módulos.
- **Los controles sirven:** se quitaron varios a propósito y las pruebas lo detectaron.

**No se comprobó:** nada desde Java, la velocidad con muchos datos, ni el borrado completo de una cuenta, que es código de MONO-12.

## 9. Falta definir

Lo decide la dueña del proyecto. La recomendación es una propuesta.

| Tema | Opciones | Recomendación |
|---|---|---|
| **Separación de las bases** (MONO-4) | Tres, en la [decisión](decisiones/2026-12-26-una-base-por-modulo.md) | Una base y un usuario por módulo |
| **Historial** (MONO-4) | a) Versiones de la pregunta. b) Copiar el texto en cada intento | a. [Comparación](#el-historial-copiar-o-guardar-versiones) |
| **Qué datos tiene el perfil** (MONO-12). El sitio original pedía nombre, apellido, teléfono, sexo y edad | a) Solo usuario, email, avatar e idioma. b) Sumar alguno, diciendo para qué se usa | a. Ninguna función los necesita, y lo que no se guarda no se puede filtrar |
| **Dónde está el archivo de la descarga** (MONO-12) | a) En la base, hasta que vence. b) No se guarda: se arma y se entrega en el momento. c) En una carpeta del servidor | a. Cumple lo decidido, que el archivo vence y se borra. Riesgo: puede quedar en una copia de seguridad hasta 30 días. La b guarda menos, pero cambia lo decidido. La c suma otro lugar para proteger |
| **Acentos y eñe en el usuario** (MONO-5) | a) No distinguen: si existe `pena`, no se puede crear `peña`. b) Distinguen | a. Evita que alguien se haga pasar por otra persona con un nombre casi igual |
| **Rol, suspensión y fecha de registro** de una cuenta eliminada (MONO-12) | a) Quedan con el número. b) Se vacían | a. Sin los otros datos no dicen quién es, y sirven para dar soporte |

**Lo que este modelo no fija,** porque se confirma en su tarea: el largo mínimo de la contraseña y cuánto dura la sesión (MONO-5), cuánto tarda en vencer una cuenta sin verificar (MONO-7) y la regla de la nota (MONO-9). Son valores del programa: cambiarlos no cambia las tablas.

[Volver a docs](README.md)
