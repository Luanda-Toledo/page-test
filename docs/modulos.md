# Módulos del backend

> **La división está decidida; construirla está planeado.** Todavía no hay módulos, tablas ni avisos.

Un **módulo** es una parte del programa que se ocupa de un tema y guarda sus propios datos. Esta página dice qué módulo es dueño de cada dato y cómo se hablan. El porqué está en las decisiones enlazadas.

1. [Los cinco módulos](#los-cinco-módulos)
2. [Quién es dueño de cada dato](#quién-es-dueño-de-cada-dato)
3. [Casos dudosos](#casos-dudosos)
4. [Cómo se hablan](#cómo-se-hablan)
5. [Borrar la cuenta y descargar los datos](#borrar-la-cuenta-y-descargar-los-datos)
6. [Decisiones tomadas](#decisiones-tomadas)
7. [Falta definir](#falta-definir)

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
| Segundo paso: la clave, cifrada, y los códigos de respaldo | Identidad | MONO-19 |
| Rol: común o administradora | Identidad | ADMIN-1 |
| Cuenta suspendida, sí o no | Identidad | MONO-5, ADMIN-3, COMU-8 |
| Motivo de la suspensión ([duda 10](#casos-dudosos)) | Administración | ADMIN-3 |
| Cuenta desactivada, y hasta qué fecha | Identidad | MONO-12 |
| Perfil: nombre, apellido, sexo, fecha de nacimiento, todos opcionales, y alias ([duda 1](#casos-dudosos)) | Identidad | MONO-12, WEB-3, COMU-6 |
| Avatar elegido y lista de avatares válidos | Identidad | MARCA-3 |
| Idioma preferido | Identidad | WEB-6 |
| Si ya vio el recorrido guiado ([duda 2](#casos-dudosos)) | Identidad | APREN-12 |
| Consentimientos: qué permitió o retiró, y cuándo. Incluye el permiso para contar visitas | Identidad | WEB-10 |
| Textos legales y sus versiones: privacidad, términos y atención al cliente ([duda 9](#casos-dudosos)) | Identidad | WEB-12, ADMIN-9 |
| Aceptaciones: quién aceptó qué versión, y cuándo | Identidad | WEB-12 |
| Celular, opcional, y si está verificado. Es el teléfono del perfil. Hace falta, verificado por SMS, solo para publicar en la comunidad | Identidad | MONO-12, COMU-7 |
| Pedidos de borrar la cuenta, y su estado. La descarga no se guarda | Identidad | MONO-12, MICRO-8 |
| Código de una cuenta eliminada, para pedir soporte. No sirve para entrar ni para recuperarla | Identidad | MONO-12 |
| Qué eligió hacer con sus mensajes al eliminar la cuenta ([duda 12](#casos-dudosos)) | Identidad | COMU-8 |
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
| Visitas de quien dio permiso ([duda 11](#casos-dudosos)) | Administración | ADMIN-5 |
| Registro de auditoría: quién hizo qué y cuándo, solo con números de cuenta ([duda 4](#casos-dudosos)) | Administración | ADMIN-2, ADMIN-8 |
| Avisos a grupos: el texto, a quiénes y cuándo | Administración | COMU-2 |
| Mensajes para entregar y su estado, también los fallidos, salvo los avisos de seguridad pendientes ([duda 5](#casos-dudosos)) | Notificaciones | MICRO-5, MICRO-12 |
| Avisos de seguridad pendientes, con el email anterior si cambió ([duda 5](#casos-dudosos)) | Identidad | MONO-7, MONO-12, MONO-19 |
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
| Historial de jugadas en el perfil (MONO-10, WEB-3) | Aprendizaje, con los intentos y las respuestas |
| Repaso de lo fallado, buscador y preguntas más falladas (APREN-4, APREN-10, ADMIN-5) | Aprendizaje |
| Ranking de la semana en curso (COMU-10) | Comunidad |
| Perfil público (COMU-6) | Comunidad, que le pide alias y avatar a Identidad |
| Actividad de una persona, estadísticas del panel e informes (ADMIN-3, ADMIN-5, ADMIN-7) | Administración, que le pide a cada módulo su parte |

**Lo que cada módulo guarda para sí.** Son datos de funcionamiento. Cada módulo tiene los suyos y no los comparte:

- Los intentos y límites de sus propias acciones (MONO-6, ADMIN-4, COMU-8).
- Las claves que evitan procesar dos veces el mismo envío (MONO-11).
- Los avisos que emitió y todavía no salieron, y los que recibió, procesados o fallidos (MICRO-2, MICRO-4).
- Cuándo vencen sus datos: cada uno borra los suyos (WEB-10).

**Lo que queda afuera.** Las imágenes de los avatares van con el [diseño](../packages/README.md), no en la base. Los logs, que son los registros técnicos del programa, no llevan datos personales (MONO-13). La caché, una copia rápida y descartable, no es dueña de nada (MICRO-13). La puerta de entrada de la etapa 7 no tiene base (MICRO-3). La zona horaria es configuración del sitio (COMU-3).

## Casos dudosos

- **Definidas:** la 3 y la 4, en el [límite de Administración](decisiones/2026-12-26-modulo-administracion.md); la 7 y la 8, en el [de Comunidad](decisiones/2026-12-26-modulo-comunidad.md). De la 5, solo los envíos que fallan, en el [de Notificaciones](decisiones/2026-12-26-modulo-notificaciones.md). De la 9 a la 12, en esta tabla: las confirmó la dueña del proyecto el 2026-12-26.
- **Abiertas:** la 1, la 2, la 6 y el resto de la 5. La tabla dice dónde quedó el dato por ahora. Se confirma en su tarea.

| N.º | Dato | Dónde quedó y por qué | Alternativa |
|---|---|---|---|
| 1 | Alias y perfil público | El alias en Identidad, porque dice quién es. Mostrarlo o no, en Comunidad, que arma esa página. Falta definir si el alias es el nombre de usuario | Los dos en Identidad |
| 2 | Recorrido visto | Identidad, para que no se repita en otro dispositivo | Guardarlo solo en el navegador: el servidor no guarda nada |
| 3 | Etiquetas, notas internas y consultas | Administración | Identidad, como en el plan. [Comparación](decisiones/2026-12-26-modulo-administracion.md) |
| 4 | Auditoría | Administración: un solo lugar para leer y proteger. Los demás avisan qué cambió | Cada módulo la suya: no depende de un aviso, pero hay que juntar cinco |
| 5 | Avisos fallidos | Un email, un SMS o la campanita: Notificaciones. Un aviso de seguridad: lo guarda Identidad hasta que Notificaciones confirma que salió. Un aviso entre módulos que no salió: quien lo emite. Uno que llegó y falló al procesarse: quien lo recibe. El panel junta todo | Un registro único de fallas para todo |
| 6 | Marco y color en uso | Comunidad: tiene la lista de los ganados y puede rechazar uno que no corresponde | Identidad, junto al avatar. Tendría que preguntarle a Comunidad, y se forma un círculo |
| 7 | Meta semanal | Comunidad, junto a las rachas | Aprendizaje, si la meta mide solo estudio |
| 8 | Duelo | Comunidad guarda la partida. Las preguntas y respuestas siguen en Aprendizaje | Todo en Aprendizaje: hay menos pedidos, pero se mezcla estudiar con competir |
| 9 | Textos legales | Identidad, junto a las aceptaciones: al entrar compara las dos cosas sin preguntarle a nadie. Además, hacen falta en la etapa 4, antes de que exista Administración. La administradora los edita con un pedido, como las preguntas | Los textos en Administración, que le dice a Identidad cuál es la versión vigente. Las flechas también bajan, pero ese dato queda en dos lugares |
| 10 | Motivo de la suspensión | Administración, como nota interna. La persona no lo ve al entrar | Identidad, para mostrarlo al entrar: Identidad no puede pedírselo a Administración |
| 11 | Visitas | Administración: solo las usa el panel. Si la persona tiene cuenta, le pregunta a Identidad si hay permiso. Sin cuenta, Identidad no tiene ese dato: [falta definirlo](#falta-definir) | Identidad, junto al permiso. Suma un tema que no hace falta para entrar |
| 12 | Qué hacer con los mensajes | Identidad, con el pedido de borrado, y viaja en el aviso | Comunidad, que tiene los mensajes. Son dos pedidos, y uno puede fallar |

## Cómo se hablan

Las reglas y sus alternativas están en la [decisión general](decisiones/2026-12-26-monolito-por-modulos.md). Hay dos formas:

- **Pedido:** un módulo llama a una función que el otro ofrece y espera la respuesta.
- **Aviso:** un módulo cuenta que algo ya pasó. No sabe quién escucha.

Solo viaja lo necesario. Las cuentas se nombran por su número interno, no por el email.

| Módulo | Les pide a otros | Avisa |
|---|---|---|
| Identidad | Nada | Código para entregar, intento de registro con un email que ya tiene cuenta, cuenta suspendida, cuenta desactivada, borrado para hacer, último email para enviar, email cambiado, contraseña cambiada, segundo paso cambiado, descarga pedida |
| Aprendizaje | A Identidad: si la cuenta está activa y si es la administradora | Cuestionario terminado, desafío del día listo |
| Comunidad | A Identidad: si la cuenta está activa, si es la administradora, alias, avatar y si el celular está verificado, nunca el número. A Aprendizaje: las preguntas de un duelo | Logro ganado, resumen semanal listo, duelo terminado |
| Notificaciones | A Identidad: si la cuenta está activa, y el email, el celular y el idioma al enviar. Hay dos excepciones, en las que el aviso ya trae el destino: un código, y el aviso de que cambió el email, que va a la dirección anterior. Le confirma cuándo salió el último email de un borrado, o un aviso de seguridad | Nada |
| Administración | A todos: lo que muestra el panel y los cambios que hace la administradora. A Identidad, además: suspender o habilitar una cuenta, cambiar los textos legales, saber si una cuenta dio permiso para contar visitas y encontrar una cuenta eliminada por su código | Nada |

Además, si la administradora cambia algo en un módulo, ese módulo avisa y Administración lo guarda en la auditoría. El aviso dice qué dato cambió y en qué cuenta, sin copiar nombres ni emails.

Notificaciones conoce a Aprendizaje por el desafío diario: el plan prevé avisos en la campanita para la etapa 8. Si se decide no avisar del desafío, esa flecha sobra.

## Borrar la cuenta y descargar los datos

Nadie toca datos ajenos. Identidad guarda el pedido y avisa, con el número interno de la cuenta. Cada módulo hace su parte y le responde.

**Borrar:**

| Paso | Qué pasa |
|---|---|
| Pedirlo | En Perfil > Configuración > Eliminar mi cuenta. La persona ve qué se borra y qué queda, puede descargar sus datos antes y elige qué pasa con sus mensajes. Confirma con su código de seguridad |
| Al empezar | Identidad desactiva la cuenta y cierra las sesiones. Sale un email con la fecha final |
| Durante 30 días | Si la persona entra, se le ofrece recuperar la cuenta. Con ese email no se crea otra |
| A los 30 días | Cada módulo borra la información personal que tiene y lo confirma. Identidad borra la suya, menos la dirección de email |
| Al terminar | Sale el último email, con un código de la cuenta para pedir soporte, e Identidad borra la dirección. Del pedido quedan el número, el código, las fechas y el estado |
| Si falta una parte | Queda pendiente y se completa después |

- **Se borra:** email, nombre de usuario, alias, datos del perfil, celular, contraseña, segundo paso, sesiones, códigos, cuentas de Google y GitHub unidas, envíos pendientes y mensajes, salvo que elija dejarlos.
- **Queda, unido solo al número de cuenta:** intentos, respuestas, resultados, test de nivel, rutas y avance, tarjetas, favoritos, puntos, posiciones de rankings cerrados, logros, rachas, colores y marcos ganados, consentimientos, aceptaciones, auditoría, rol, si estaba suspendida y fecha de registro. Lo que falta decidir está en [Falta definir](#falta-definir).

**Descargar:** la cuenta sigue igual. Si está suspendida, no puede descargar: pide sus datos por atención al cliente. Cada módulo entrega sus datos, y Administración incluye las notas internas. Identidad arma el archivo y lo entrega en el momento, sin guardarlo. Si se corta, hay que pedirlo de nuevo. Si falta una parte, figura incompleto: no se entrega como si estuviera todo.

En la etapa 2 pasa todo dentro del mismo programa (MONO-12). En la 7, un servicio puede estar apagado y responde al volver (MICRO-8). Ahí hay que revisar la descarga, porque puede no salir completa en el momento.

- **Un aviso repetido** no cambia el resultado.
- **Un aviso tardío no vuelve a crear datos personales.** Si "logro ganado" llega después del borrado, Notificaciones lo descarta. Cómo sabe que la cuenta ya no existe se define en MONO-12.
- **El estado del pedido** es de Identidad. La persona se entera por los dos emails, y la administradora lo ve en el panel, desde la etapa 5.
- **Un módulo nuevo** se suma a la lista de los que tienen que responder, que guarda Identidad.

## Decisiones tomadas

Las tomó la dueña del proyecto: de la 1 a la 13, el 2026-12-26; de la 14 a la 18, el 2026-12-27, con los detalles de la 15 y la 17 el 2027-01-01. Todavía no están programadas. Las opciones de las primeras y lo que se pierde están en la [decisión](decisiones/2026-12-26-borrado-y-privacidad.md).

| N.º | Tema | Qué se decidió | Por qué |
|---|---|---|---|
| 1 | Eliminar la cuenta (MONO-12) | Se pide en Perfil > Configuración > Eliminar mi cuenta y se confirma con el código de seguridad. Queda desactivada 30 días y se puede recuperar entrando. Un email avisa al empezar y otro al terminar | Da tiempo a arrepentirse, y la persona se entera aunque ya no pueda entrar |
| 2 | Historial de jugadas (MONO-10) | En el perfil: fecha, cuestionario, nota, aciertos, errores, tiempo y un resumen por nivel, por ejemplo "5 fáciles, 3 medias, 2 difíciles". Al abrir la jugada se ve qué respondió en cada pregunta y su nivel. El cuestionario no tiene un nivel propio | La persona puede repasar cómo le fue. El nivel ya es de cada pregunta (APREN-1): no se suma un dato |
| 3 | Mensajes publicados (COMU-8) | La persona elige: se borran, o quedan como "Cuenta eliminada". Si no elige, se borran | Son suyos. Sin respuesta, se toma la opción que guarda menos |
| 4 | Resultados y auditoría (MONO-12, ADMIN-8) | Se borra solo la información personal. El resto queda unido al número de cuenta, y los resultados los ve solo la administradora, salvo los duelos, que [falta definir](#falta-definir). La auditoría guarda solo números | Las estadísticas siguen completas, se puede dar soporte, y la auditoría no se puede editar |
| 5 | Consultas sin cuenta (ADMIN-4) | Se borran a los 12 meses, o antes a pedido. Cómo se comprueba quién lo pide se define en ADMIN-4 | No hay una cuenta que avise cuándo borrarlas |
| 6 | Copias de seguridad (FINAL-4) | Duran 30 días. Con los 30 de recuperación, un dato tarda unos 60 días en desaparecer, si no queda nada pendiente | Alcanza para volver atrás sin guardar datos viejos para siempre |
| 7 | Notas internas (MONO-12) | La descarga las incluye | También son datos sobre esa persona |
| 8 | Uso y textos legales (ADMIN-5, WEB-10, WEB-12, ADMIN-9) | "Uso" cuenta cuestionarios y visitas. El permiso para las visitas se pide en las cookies y en los términos, y se puede rechazar: el sitio se usa igual. En el pie hay páginas de privacidad, términos y atención al cliente. Las edita solo la administradora, cada cambio crea una versión, y al entrar hay que leerla y aceptarla | Cada persona sabe qué se guarda, y queda registrado qué versión aceptó |
| 9 | Zona horaria (COMU-3) | Una sola, la de Argentina. Se muestra a qué hora equivale para cada persona | El día y la semana cortan igual para todas |
| 10 | Suspender (ADMIN-3, COMU-8) | La administradora bloquea la entrada, sin cambiar la contraseña. Después de poner bien la contraseña y el segundo paso, la persona ve que su cuenta está suspendida y que escriba a atención al cliente. No ve el motivo ni puede descargar sus datos: los pide por ahí. Escribe sin iniciar sesión, y la administradora la habilita cuando se resuelve. No existe "solo no puede escribir" | Un solo nivel es más fácil de entender y de comprobar |
| 11 | Mismo email durante los 30 días (MONO-12) | No se crea otra cuenta. La pantalla responde lo mismo que a cualquiera, y sale un email: la cuenta está desactivada y se recupera entrando. Si prefiere empezar de cero, le recomienda esperar a que pasen los 30 días, registrarse con otro email o escribir a atención al cliente | Nadie pierde su cuenta por error, y no se puede averiguar si un email tiene cuenta |
| 12 | Rankings (COMU-10) | Una cuenta eliminada desaparece de todos, también de los cerrados. No queda ni como "Cuenta eliminada". El registro lo ve solo la administradora, en el panel | Los demás no la vuelven a ver, y se puede ayudar a la persona si lo pide |
| 13 | Soporte después de los 30 días (MONO-12, ADMIN-3) | El último email lleva un código de la cuenta, difícil de adivinar. Con ese código la administradora encuentra el registro. El panel le avisa que la cuenta se eliminó porque pasaron los 30 días y no se puede recuperar | Ya no hay nombre ni email para buscarla, y así no hace falta guardar ningún dato personal |
| 14 | Descarga (MONO-12) | Se arma y se entrega en el momento. No se guarda. Reemplaza la idea anterior, un archivo que vencía | No queda una copia con todos los datos juntos |
| 15 | Perfil (MONO-12, WEB-3) | Además de usuario y email, se puede completar nombre, apellido, sexo, fecha de nacimiento y teléfono. Todos son opcionales. En sexo se elige femenino, masculino, otro o "prefiero no decirlo". El perfil muestra qué porcentaje de los siete datos está completo, así que empieza en 29 %, y se recuerda en cada inicio de sesión hasta completarlo | Cada persona decide qué cuenta de sí misma |
| 16 | Teléfono (MONO-12, COMU-7) | Es opcional y queda sin comprobar. Para publicar en la comunidad es obligatorio y se comprueba por SMS | Se pide solo a quien lo necesita |
| 17 | Avisos de seguridad (MONO-7, MONO-12, MONO-19) | Se guardan los pendientes, sin ningún código, hasta mandarlos. Se avisa también cada vez que cambia la contraseña, sin ponerla en el email | Si el programa se apaga, el aviso igual sale |
| 18 | Rol, suspensión y fecha de registro de una cuenta eliminada (MONO-12, WEB-12) | Quedan junto al número. La página de privacidad lo dice | Sin los otros datos no dicen quién es, y sirven para dar soporte |

## Falta definir

Lo decide la dueña del proyecto. La recomendación es una propuesta, no una decisión. Cada duda se decide antes de empezar su tarea: hasta entonces no frena nada.

| Tema | Opciones | Recomendación |
|---|---|---|
| **Textos libres** (MONO-12): notas propias, notas internas, etiquetas, motivo de una suspensión si no sale de una lista, reportes y consultas hechas con cuenta | a) Son información personal y se borran. b) Quedan unidos al número | a. Pueden tener nombres o emails escritos adentro |
| **Ajustes y avisos** (MONO-12): idioma, avatar elegido, preferencias, campanita, meta semanal, marco en uso, si el perfil se muestra y si vio el recorrido | a) Se borran. b) Quedan unidos al número | a. Sin la persona no sirven para nada, y el avatar es parte de su perfil |
| **Duelo terminado** (COMU-11) | a) Queda, con "Cuenta eliminada". b) Se borra para las dos personas | a. La otra persona conserva su historial |
| **Duelo en curso** al desactivar la cuenta (COMU-11) | a) Cuenta como abandono. b) Espera los 30 días | a. La otra persona no queda esperando |
| **Los 30 días** (MONO-12, COMU-10): qué ven los demás mientras está desactivada | a) Se ocultan el perfil, el alias, los mensajes y su lugar en los rankings, y vuelven si se recupera la cuenta. b) Todo sigue a la vista hasta el final | a. Quien pidió irse deja de verse enseguida |
| **Lugar vacío en un ranking cerrado** (COMU-10), cuando se elimina una cuenta | a) Los demás suben un puesto. b) Queda el hueco | a. Un hueco muestra que alguien se fue, y con pocas personas se puede deducir quién |
| **Adelantar el borrado** (MONO-12): si la persona se lo pide a atención al cliente | a) Se puede, comprobando antes que es la dueña de la cuenta. b) No: hay que esperar los 30 días | a. Es quien decide, y puede volver a usar su email antes |
| **Último email que no sale** (MONO-12) | a) Se reintenta unos días y la dirección se borra igual. b) Se guarda hasta que salga | a, con 3 días. Con la b puede quedar guardada para siempre. Con la a, la persona se queda sin su código para pedir soporte |
| **No aceptar un texto nuevo** (WEB-12) | a) No usa el sitio, pero puede descargar sus datos y eliminar la cuenta. b) No puede hacer nada | a. Nadie queda sin acceso a sus datos |
| **Visitas** (ADMIN-5) | a) Se guardan sin número de cuenta: página y día. b) Con número, y quedan después del borrado | a. Alcanza para contar y guarda menos |
| **Permiso de quien visita sin cuenta** (WEB-10, ADMIN-5) | a) Su elección queda solo en su navegador. b) No se cuentan visitas sin cuenta | a. Respeta lo que eligió sin guardar un dato nuevo en el servidor |
| **Eliminar la cuenta estando suspendida** (ADMIN-3) | a) Lo pide por atención al cliente. b) Espera a que la habiliten | a, comprobando antes que es la dueña de la cuenta |
| **Motivos de una suspensión** (ADMIN-3) | Falta la lista. El primer ejemplo es "actividad sospechosa" | Una lista corta, para no escribir un texto libre cada vez |
| **El motivo en los datos que se entregan** (ADMIN-3): en la descarga, si la cuenta ya está habilitada, o en lo que manda atención al cliente | a) Se incluye, como las demás notas internas. b) No se incluye | a. Con motivos de una lista, no hay texto libre que cuidar |

[Volver a docs](README.md)
