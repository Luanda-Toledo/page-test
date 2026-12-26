# Módulos del backend

> **La división está decidida; construirla está planeado.** Todavía no hay módulos, tablas ni avisos.

Un **módulo** es una parte del programa que se ocupa de un tema y guarda sus propios datos. Esta página dice qué módulo es dueño de cada dato y cómo se hablan. El porqué está en las decisiones enlazadas.

1. [Los cinco módulos](#los-cinco-módulos)
2. [Quién es dueño de cada dato](#quién-es-dueño-de-cada-dato)
3. [Casos dudosos](#casos-dudosos)
4. [Cómo se hablan](#cómo-se-hablan)
5. [Borrar la cuenta y descargar los datos](#borrar-la-cuenta-y-descargar-los-datos)
6. [Falta definir](#falta-definir)

Los códigos como `MONO-5` son tareas del plan del proyecto. Las etapas son las del plan, de la 0 a la 9.

## Los cinco módulos

| Módulo | De qué se ocupa | Aparece en | Por qué ese límite |
|---|---|---|---|
| Identidad | Quién es cada persona y si puede entrar | Etapa 2 | [Decisión](decisiones/2026-12-26-modulo-identidad.md) |
| Aprendizaje | Qué se estudia, qué se responde y cómo le fue | Etapa 2 | [Decisión](decisiones/2026-12-26-modulo-aprendizaje.md) |
| Notificaciones | Hacer llegar un mensaje | Etapa 2, solo emails. SMS y campanita, etapa 8 | [Decisión](decisiones/2026-12-26-modulo-notificaciones.md) |
| Administración | El trabajo interno de la administradora | Etapa 5 | [Decisión](decisiones/2026-12-26-modulo-administracion.md) |
| Comunidad | Lo que pasa entre personas y los premios | Etapa 8 | [Decisión](decisiones/2026-12-26-modulo-comunidad.md) |

La flecha significa "conoce a": le hace pedidos o escucha sus avisos.

```mermaid
flowchart TD
    ADM["Administración"] --> NOT["Notificaciones"]
    ADM --> COM["Comunidad"]
    ADM --> APR["Aprendizaje"]
    ADM --> IDE["Identidad"]
    NOT --> COM
    NOT --> APR
    NOT --> IDE
    COM --> APR
    COM --> IDE
    APR --> IDE
```

Las flechas siempre bajan: Identidad no conoce a nadie y nadie conoce a Administración. Así no hay círculos, y se puede cambiar un módulo de arriba sin tocar los de abajo.

## Quién es dueño de cada dato

El **dueño** es el único que guarda el dato, lo cambia y responde por él. Los demás se lo piden.

| Dato | Dueño | Tareas |
|---|---|---|
| Cuenta: número interno, nombre de usuario, email y si está verificado | Identidad | MONO-4, MONO-5, MONO-7 |
| Contraseña, guardada con hash: un cálculo hecho para que no se pueda deshacer | Identidad | MONO-5 |
| Cuentas de Google y GitHub unidas | Identidad | MONO-8 |
| Sesiones abiertas y su renovación | Identidad | MONO-5 |
| Códigos de un solo uso, para el email, la contraseña y el celular | Identidad | MONO-7, COMU-7 |
| Rol: común o administradora | Identidad | ADMIN-1 |
| Cuenta suspendida | Identidad | MONO-5, COMU-8 |
| Perfil: datos personales y alias ([duda 1](#casos-dudosos)) | Identidad | MONO-12, WEB-3, COMU-6 |
| Avatar elegido y lista de avatares válidos | Identidad | MARCA-3 |
| Idioma preferido | Identidad | WEB-6 |
| Si ya vio el recorrido guiado ([duda 2](#casos-dudosos)) | Identidad | APREN-12 |
| Consentimientos: qué aceptó o retiró, y cuándo | Identidad | WEB-10 |
| Celular y si está verificado | Identidad | COMU-7 |
| Pedidos de borrar la cuenta o descargar los datos, y su estado | Identidad | MONO-12, MICRO-8 |
| Marca de cuenta de demostración | Identidad | FINAL-1 |
| Temas, cuestionarios, preguntas, opciones y respuestas correctas | Aprendizaje | MONO-9, ADMIN-2 |
| Explicación, nivel y versión en inglés de cada pregunta | Aprendizaje | APREN-1, APREN-2, APREN-3 |
| Material de estudio | Aprendizaje | ADMIN-2 |
| Glosario | Aprendizaje | APREN-9 |
| Intentos, respuestas dadas y resultados | Aprendizaje | MONO-9, MONO-10 |
| Inicio y límite de tiempo de un examen | Aprendizaje | APREN-5 |
| Rutas y avance de cada persona | Aprendizaje | APREN-6 |
| Resultado del test de nivel y ruta recomendada | Aprendizaje | APREN-7 |
| Tarjetas de memoria y cuándo toca repasar cada una | Aprendizaje | APREN-8 |
| Favoritos y notas propias | Aprendizaje | APREN-11 |
| Desafío de cada día y contenido de los juegos | Aprendizaje | COMU-9 |
| Etiquetas y notas internas sobre una persona ([duda 3](#casos-dudosos)) | Administración | ADMIN-3 |
| Consultas del formulario de contacto ([duda 3](#casos-dudosos)) | Administración | ADMIN-3, ADMIN-4 |
| Registro de auditoría: quién hizo qué y cuándo ([duda 4](#casos-dudosos)) | Administración | ADMIN-2, ADMIN-8 |
| Avisos a grupos: el texto, a quiénes y cuándo | Administración | COMU-2 |
| Mensajes para entregar y su estado, también los fallidos ([duda 5](#casos-dudosos)) | Notificaciones | MICRO-5, MICRO-12 |
| Campanita: avisos de cada persona y si los leyó | Notificaciones | COMU-1 |
| Preferencias: qué avisos y emails quiere recibir | Notificaciones | COMU-1, COMU-5 |
| Movimientos de puntos, logros y rachas | Comunidad | COMU-3 |
| Colores y marcos ganados, y cuál usa ([duda 6](#casos-dudosos)) | Comunidad | COMU-4 |
| Meta semanal ([duda 7](#casos-dudosos)) | Comunidad | COMU-5 |
| Si el perfil público se muestra ([duda 1](#casos-dudosos)) | Comunidad | COMU-6 |
| Conversaciones y mensajes | Comunidad | COMU-8 |
| Reportes, mensajes ocultos y decisiones de moderación | Comunidad | COMU-8 |
| Ligas y posiciones de las semanas cerradas | Comunidad | COMU-10 |
| Duelos: quiénes juegan, estado y ganador ([duda 8](#casos-dudosos)) | Comunidad | COMU-11 |

**Lo que se calcula no suma otro dueño.** Sale de los datos de arriba:

| Qué se ve | Quién lo calcula |
|---|---|
| Repaso de lo fallado, buscador y preguntas más falladas (APREN-4, APREN-10, ADMIN-5) | Aprendizaje |
| Ranking de la semana en curso (COMU-10) | Comunidad |
| Perfil público (COMU-6) | Comunidad, que le pide alias y avatar a Identidad |
| Actividad de una persona, estadísticas del panel e informes (ADMIN-3, ADMIN-5, ADMIN-7) | Administración, que le pide a cada módulo su parte |

**Lo que cada módulo guarda para sí.** Son datos de funcionamiento. Cada módulo tiene los suyos y no los comparte:

- Los intentos y límites de sus propias acciones (MONO-6, ADMIN-4, COMU-8).
- Las claves que evitan procesar dos veces el mismo envío (MONO-11).
- Los avisos que emitió y todavía no salieron, y los que recibió, procesados o fallidos (MICRO-2, MICRO-4).
- Cuándo vencen sus datos: cada uno borra los suyos (WEB-10).

**Lo que queda afuera.** Las imágenes de los avatares van con el [diseño](../packages/README.md), no en la base. Los logs, que son los registros técnicos del programa, no llevan datos personales (MONO-13). La caché, una copia rápida y descartable, no es dueña de nada (MICRO-13). La puerta de entrada de la etapa 7 no tiene base (MICRO-3).

## Casos dudosos

- **Definidas:** la 3 y la 4, en el [límite de Administración](decisiones/2026-12-26-modulo-administracion.md); la 7 y la 8, en el [de Comunidad](decisiones/2026-12-26-modulo-comunidad.md). De la 5, solo los envíos que fallan, en el [de Notificaciones](decisiones/2026-12-26-modulo-notificaciones.md).
- **Abiertas:** la 1, la 2, la 6 y el resto de la 5. La tabla dice dónde quedó el dato por ahora. Se confirma en su tarea.

| N.º | Dato | Dónde quedó y por qué | Alternativa |
|---|---|---|---|
| 1 | Alias y perfil público | El alias en Identidad, porque dice quién es. Mostrarlo o no, en Comunidad, que arma esa página. Falta definir si el alias es el nombre de usuario | Los dos en Identidad |
| 2 | Recorrido visto | Identidad, para que no se repita en otro dispositivo | Guardarlo solo en el navegador: el servidor no guarda nada |
| 3 | Etiquetas, notas internas y consultas | Administración | Identidad, como en el plan. [Comparación](decisiones/2026-12-26-modulo-administracion.md) |
| 4 | Auditoría | Administración: un solo lugar para leer y proteger. Los demás avisan qué cambió | Cada módulo la suya: no depende de un aviso, pero hay que juntar cinco |
| 5 | Avisos fallidos | Un email, un SMS o la campanita: Notificaciones. Un aviso entre módulos que no salió: quien lo emite. Uno que llegó y falló al procesarse: quien lo recibe. El panel junta todo | Un registro único de fallas para todo |
| 6 | Marco y color en uso | Comunidad: tiene la lista de los ganados y puede rechazar uno que no corresponde | Identidad, junto al avatar. Tendría que preguntarle a Comunidad, y se forma un círculo |
| 7 | Meta semanal | Comunidad, junto a las rachas | Aprendizaje, si la meta mide solo estudio |
| 8 | Duelo | Comunidad guarda la partida. Las preguntas y respuestas siguen en Aprendizaje | Todo en Aprendizaje: hay menos pedidos, pero se mezcla estudiar con competir |

## Cómo se hablan

Las reglas y sus alternativas están en la [decisión general](decisiones/2026-12-26-monolito-por-modulos.md). Hay dos formas:

- **Pedido:** un módulo llama a una función que el otro ofrece y espera la respuesta.
- **Aviso:** un módulo cuenta que algo ya pasó. No sabe quién escucha.

Solo viaja lo necesario. Las cuentas se nombran por su número interno, no por el email.

| Módulo | Les pide a otros | Avisa |
|---|---|---|
| Identidad | Nada | Código para entregar, cuenta suspendida, borrado pedido, descarga pedida |
| Aprendizaje | A Identidad: si la cuenta está activa y si es la administradora | Cuestionario terminado, desafío del día listo |
| Comunidad | A Identidad: si la cuenta está activa, si es la administradora, alias, avatar y si el celular está verificado, nunca el número. A Aprendizaje: las preguntas de un duelo | Logro ganado, resumen semanal listo, duelo terminado |
| Notificaciones | A Identidad: si la cuenta está activa, y el email, el celular y el idioma al enviar. La excepción es un código: el aviso ya trae el destino | Nada |
| Administración | A todos: lo que muestra el panel y los cambios que hace la administradora | Nada |

Además, si la administradora cambia algo en un módulo, ese módulo avisa y Administración lo guarda en la auditoría.

Notificaciones conoce a Aprendizaje por el desafío diario: el plan prevé avisos en la campanita para la etapa 8. Si se decide no avisar del desafío, esa flecha sobra.

## Borrar la cuenta y descargar los datos

Nadie toca datos ajenos. Identidad guarda el pedido y avisa, con el número interno de la cuenta. Cada módulo hace su parte y le responde.

| Paso | Borrar | Descargar |
|---|---|---|
| Al empezar | Identidad cierra las sesiones e impide entrar | La cuenta sigue igual |
| Cada módulo | Borra sus datos personales y lo confirma | Entrega sus datos |
| Al terminar | Identidad borra los suyos. Del pedido quedan el número, las fechas y el estado | Identidad arma un archivo, que vence y se borra |
| Si falta una parte | Queda pendiente y se completa después | Figura incompleto: no se entrega como si estuviera todo |

En la etapa 2 pasa todo dentro del mismo programa (MONO-12). En la 7, un servicio puede estar apagado y responde al volver (MICRO-8).

- **Un aviso repetido** no cambia el resultado.
- **Un aviso tardío no vuelve a crear datos.** Si "cuestionario terminado" llega después del borrado, Comunidad lo descarta. Cómo sabe que la cuenta ya no existe se define en MONO-12.
- **El estado del pedido** es de Identidad, y la administradora lo ve en el panel, desde la etapa 5.
- **Un módulo nuevo** se suma a la lista de los que tienen que responder, que guarda Identidad.

## Falta definir

Lo decide la dueña del proyecto:

- **Estado del borrado:** cómo lo ve la persona, que ya no puede entrar. Por ejemplo, con un enlace o un email al terminar.
- **Resultados:** si se borran con la cuenta, o quedan para las estadísticas sin nada que los una a una persona.
- **Mensajes ya publicados** en una conversación: qué pasa al borrar la cuenta.
- **Auditoría:** qué queda, porque no se puede editar. Una opción es guardar desde el principio solo números de cuenta, sin nombres ni emails.
- **Consultas enviadas sin cuenta:** solo se pueden buscar por el email.
- **Copias de seguridad:** cuánto tiempo sobreviven ahí los datos borrados (FINAL-4).
- **Notas internas:** si la descarga las incluye.
- **"Uso" en las estadísticas** (ADMIN-5): si cuenta intentos o visitas. Las visitas serían un dato nuevo, todavía sin dueño.
- **Zona horaria** (COMU-3): si es una para todo el sitio, es configuración. Si cada persona elige la suya, es de Identidad.
- **Suspender** (COMU-8): impedir la entrada es de Identidad. Si además se puede impedir solo escribir, ese dato es de Comunidad.

[Volver a docs](README.md)
