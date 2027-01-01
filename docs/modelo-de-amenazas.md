# Modelo de amenazas

> **Estado: propuesto**, salvo las [decisiones de la sección 6](#6-decisiones-tomadas), que ya se tomaron. Casi todo lo que sigue está planeado. Del sitio nuevo existen un [backend](../services/monolito/README.md) que arranca y responde un chequeo de salud, el [paquete de diseño](../packages/diseno/README.md) y las [preguntas pasadas a datos](../services/contenido-inicial/README.md). El [sitio original](../infra/legacy/README.md) se usa solo en una máquina local. No hay nada publicado.

Un **modelo de amenazas** dice qué podría salir mal, a propósito o por error, y qué se hace para evitarlo. Se escribe antes de programar: es más barato cambiar una idea que un programa.

1. [Qué protegemos y de quién](#1-qué-protegemos-y-de-quién)
2. [Cómo leer las tablas](#2-cómo-leer-las-tablas)
3. [Amenazas](#3-amenazas)
4. [Lo que se sumó al plan](#4-lo-que-se-sumó-al-plan)
5. [Riesgos que se aceptan por ahora](#5-riesgos-que-se-aceptan-por-ahora)
6. [Decisiones tomadas](#6-decisiones-tomadas)
7. [Cuándo se revisa](#7-cuándo-se-revisa)
8. [Recomendaciones para publicar](#8-recomendaciones-para-publicar)
9. [Fuentes](#9-fuentes)

Los códigos como `MONO-5` son tareas del plan del proyecto. Los módulos están en [Módulos del backend](modulos.md).

## 1. Qué protegemos y de quién

**Qué:**

- **Las cuentas:** contraseñas, sesiones y códigos.
- **Los datos personales:** email, celular opcional, perfil con nombre, apellido, sexo y fecha de nacimiento, también opcionales, historial, notas y mensajes.
- **El panel de administración:** quien entra ahí ve y cambia casi todo.
- **La confianza en los resultados:** puntos, ranking y duelos.
- **El proyecto:** el repo, que es público, y lo que se construye con él.

**De quién:** programas automáticos, personas con cuenta que quieren ver lo ajeno o hacer trampa, quien consiguió una sesión o una copia, una librería alterada y los errores propios.

**Por dónde pasan los datos.** Cada recuadro es una zona. El borde es una **frontera de confianza**: lo que lo cruza se vuelve a comprobar del lado que recibe. Las pantallas corren en el navegador de cada persona, que puede cambiarlas: por eso **ocultar un botón no protege nada**, y decide el backend.

```mermaid
flowchart LR
    subgraph Z1["Internet: no se confía"]
        V["Visitante"]
        U["Usuaria"]
        A["Administradora"]
        W["Pantallas"]
    end
    subgraph Z2["Infotest"]
        B["Backend"]
    end
    subgraph Z3["Datos"]
        D[("Base")]
        L["Logs"]
        C["Copias"]
    end
    subgraph Z4["Otras empresas"]
        G["Google y GitHub"]
        E["Email y SMS"]
    end
    subgraph Z5["Desarrollo"]
        R["Repo y controles"]
    end
    V -->|"registro, consulta"| W
    U -->|"respuestas, textos"| W
    A -->|"cambios"| W
    W -->|"pedido y cookie"| B
    B -->|"solo lo permitido"| W
    B <-->|"consultas"| D
    B -->|"sin datos personales"| L
    D -->|"todo"| C
    G -->|"quién es"| B
    B -->|"códigos, avisos"| E
    R -->|"programa"| B
```

## 2. Cómo leer las tablas

El riesgo se piensa **como si el sitio estuviera publicado y sin protección**.

| Nivel | Qué tan grave | Qué tan probable |
|---|---|---|
| Alta | Alguien usa una cuenta ajena o el panel, o se filtran datos personales | Alcanza con un navegador o un programa automático |
| Media | Se pierde la confianza en los puntos, molesta a varias personas o corta una función | Hace falta engañar a alguien, aprovechar un error o conocer un detalle |
| Baja | Es una molestia que se arregla fácil | Hace falta haber entrado antes a otra parte |

Las dos columnas se combinan como propone [OWASP](https://owasp.org/www-community/OWASP_Risk_Rating_Methodology), una organización que publica guías de seguridad: alta y alta es **crítico**; alta y media es **alto**; media y media, o alta y baja, es **medio**. Sirve para ordenar; no es una medición.

**Estado:** *planeado* es que no existe. *Parcial* es que una parte ya está, y se dice cuál. Todavía no hay ninguna *hecha*.

"Cómo se evita" es una propuesta que cada tarea confirma, salvo lo que cita una decisión `D`: eso ya se eligió. `D` y un número remiten a [una decisión tomada](#6-decisiones-tomadas).

## 3. Amenazas

### Riesgo crítico

| N.º | Qué puede pasar | Contra qué | Grave / probable | Cómo se evita | Cómo se va a comprobar | Tarea y estado |
|---|---|---|---|---|---|---|
| 1 | Entran a una cuenta probando contraseñas, comunes o filtradas de otros sitios | Identidad: cuentas | Alta / alta | Límite por cuenta y por origen. Contraseñas con *hash*, un cálculo lento hecho para que no se pueda deshacer. Un segundo paso en todas las cuentas: con la contraseña sola no se entra (D9) | Muchos intentos a la vez quedan frenados. En la base no hay contraseñas legibles. Con la contraseña correcta y sin el código, no se entra | MONO-5, MONO-6, MONO-19. Planeado |
| 2 | Cambian un número en el pedido y ven o tocan datos de otra persona | Todos los módulos | Alta / alta | La cuenta sale de la sesión, nunca del pedido. Cada operación comprueba de quién es el dato | Con dos cuentas, cada operación privada rechaza a la otra | MONO-10, MONO-12, APREN-11. Planeado |
| 3 | Adivinan un código de verificación o de recuperación | Identidad: códigos | Alta / alta | Código al azar, que vence, sirve una vez y para un solo fin. Pedir otro no reinicia los intentos. Se guarda con hash | Se rechaza un código vencido, usado, de otra cuenta o de otro fin | MONO-6, MONO-7, COMU-7. Planeado |
| 4 | Una cuenta común llega a ser administradora | Identidad: rol. Administración | Alta / alta | Lo no permitido se rechaza por defecto, también adentro del módulo. El registro y el perfil aceptan solo una lista de campos, sin el rol | Una cuenta común recibe un rechazo en cada operación del panel. Mandar el rol en el registro no cambia nada | ADMIN-1, MONO-5, MONO-12. Planeado |
| 5 | Un texto escrito por alguien se ejecuta como una orden en la base (*inyección SQL*) | La base de todos los módulos | Alta / alta | Los datos viajan separados de la consulta, con parámetros. Nunca se pegan como texto | El análisis de código frena el PR. Una prueba busca con comillas y símbolos | MONO-3, MONO-4, APREN-10. Parcial: el [análisis de código](controles.md) está y falta probarlo con un PR. La prueba con comillas y símbolos está planeada |

### Riesgo alto

| N.º | Qué puede pasar | Contra qué | Grave / probable | Cómo se evita | Cómo se va a comprobar | Tarea y estado |
|---|---|---|---|---|---|---|
| 6 | Roban una sesión abierta, o una cuenta suspendida sigue adentro | Identidad: sesiones | Alta / media | El *token*, la prueba de que ya entraste, dura poco y va en una cookie que los scripts no leen. Se renueva cada vez: si aparece uno ya usado, se cierra esa sesión. Hay que volver a entrar a los 30 días; la administradora, al día o tras una hora sin uso (D3). Salir, suspender o cambiar la contraseña corta en el momento, en todos los servicios | Cada servicio rechaza un token vencido, alterado, sin firma, ya renovado o de una cuenta suspendida | MONO-5, WEB-2, MICRO-3, MICRO-6. Planeado |
| 7 | Un alias, una nota, una consulta o un mensaje trae un script y corre en el navegador de otra persona (*XSS*) | Identidad, Aprendizaje, Comunidad y, sobre todo, el panel | Alta / media | Todo se muestra como texto, nunca como HTML. Los enlaces se validan. Largo máximo en el servidor | Un texto con etiquetas se ve tal cual en cada campo, en el panel y en los emails | MONO-12, WEB-1, ADMIN-3, ADMIN-4, APREN-11, COMU-8. Planeado |
| 8 | Se apropian de una cuenta al unirla con Google o GitHub | Identidad: cuentas unidas | Alta / media | Se une por el identificador fijo del proveedor, con el email verificado de los dos lados. La respuesta del proveedor vale solo si el pedido salió de ese navegador. Si el email ya tiene cuenta, se pide entrar a ella, con su segundo paso, y ahí se une (D4, D9) | Se rechaza un email sin verificar de cada lado, una respuesta que nadie pidió y unir sin haber entrado a la cuenta | MONO-8, MONO-19. Planeado |
| 9 | Averiguan si un email está registrado | Identidad: email | Media / alta | En el ingreso, el registro, la recuperación y los códigos, la misma respuesta y en un tiempo parecido, exista o no la cuenta. Si alguien se registra con un email que ya tiene cuenta, se avisa a ese email (D2) | Se comparan las respuestas con un email que existe y otro que no | MONO-5, MONO-6, MONO-7. Planeado |
| 10 | Llenan de emails a alguien, o mandan basura por el formulario de contacto | Notificaciones, Administración | Media / alta | Límite por destino y por origen, y "no soy un robot" comprobado en el servidor. El email no repite textos de quien lo pidió | Se piden muchos códigos para el mismo email y salen pocos | MONO-6, MONO-7, ADMIN-4. Planeado |
| 11 | Hacen trampa con respuestas, tiempo o puntos | Aprendizaje, Comunidad | Media / alta | El servidor corrige, mide el tiempo y suma, sin usar la nota que diga el navegador. La correcta y su explicación se ven recién al terminar (D5). Un cuestionario suma solo la primera vez (D7) | La API y el buscador no muestran la correcta antes de terminar. Un envío tarde, repetido o con puntos inventados no suma | MONO-9, APREN-5, APREN-10, COMU-3, COMU-4, COMU-10, COMU-11. Planeado |
| 12 | Molestan, mandan basura o publican datos de otra persona en una conversación | Comunidad | Media / alta | Solo texto, límite de mensajes, celular verificado, y reportar, ocultar o suspender. El perfil público nunca muestra email ni celular | Pruebas del límite, de la suspensión y de qué campos trae el perfil público | COMU-6, COMU-7, COMU-8. Planeado |
| 13 | El archivo con todos los datos de una persona llega a otra | Identidad: descarga | Alta / media | Lo baja solo su dueña, con la sesión abierta. Se arma y se entrega en el momento: no se guarda | El mismo pedido, desde otra cuenta, trae solo los datos de esa otra. Después de entregarlo, no queda ningún archivo en el servidor | MONO-12, MICRO-8. Planeado |
| 14 | Un texto que empieza como fórmula se ejecuta al abrir un informe | Administración, y la computadora de quien lo abre | Alta / media | En Excel, lo que escribió una persona se guarda como celda de texto. En el PDF, no se interpreta como HTML | Se exportan textos que parecen fórmulas y se revisa el tipo de cada celda | ADMIN-7. Planeado |
| 15 | Una librería, una imagen o una herramienta del PR viene alterada o con una falla | El proyecto entero | Alta / media | Versiones fijas y revisión automática. El control del PR tiene permisos mínimos, y un PR ajeno no llega a las claves | Un PR de prueba con una librería vulnerable queda frenado | MONO-3, FINAL-8. Parcial: las imágenes de Docker tienen versión y huella fijas, `master` cambia solo por PR y hay un [control de librerías](controles.md), que falta probar con un PR. Nadie revisa las fallas que vienen dentro de las imágenes |
| 16 | Una clave o un dato real termina en el repo público | El proyecto, datos personales | Alta / media | Las claves van en `.env`, fuera de git, y un control las busca en cada PR. Las pruebas usan datos inventados. Una clave que se escapa se cambia | Un PR de prueba con una clave falsa queda frenado | MONO-3. Parcial: git ignora los `.env` y hay un [control de claves](controles.md), que falta probar con un PR. Ese control no detecta datos personales |
| 17 | La cuenta de demostración se usa para tocar datos reales o dejar contenido ofensivo | Todos los módulos | Media / alta | Datos ficticios y separados, sin panel real, sin envíos y con reinicio automático. Cómo entra, si todas las cuentas piden un segundo paso (D9), se define en FINAL-1 | Desde la demo se intenta leer una cuenta real y mandar un email | FINAL-1. Planeado |
| 18 | Alguien falla a propósito con el usuario de otra persona, y el límite la deja afuera | Identidad: acceso | Media / alta | Frenar cada vez más, sin bloquear para siempre, y que la dueña pueda entrar recuperando la contraseña | Después de muchos intentos ajenos, la dueña logra entrar | MONO-6, MONO-7. Planeado |

### Riesgo medio

| N.º | Qué puede pasar | Contra qué | Grave / probable | Cómo se evita | Cómo se va a comprobar | Tarea y estado |
|---|---|---|---|---|---|---|
| 19 | Alguien lee un código dentro de un aviso entre módulos, porque [viaja a la vista](decisiones/2026-12-26-modulo-identidad.md#consecuencias) | Identidad, Notificaciones | Alta / baja | Se borra del aviso al entregarse o al vencer. No va a los logs ni al panel de avisos fallidos | Después de entregar, el código no aparece en la base ni en los logs | MONO-7, MICRO-4, MICRO-5, MICRO-12. Planeado |
| 20 | Los logs guardan datos personales, contraseñas o tokens | Todos los módulos | Alta / baja | Se anotan el número de cuenta y el del pedido, no el email ni el contenido. | Se hace un registro completo y se buscan esos datos en los logs | MONO-13. Planeado |
| 21 | Alguien se lleva una copia de seguridad, o al restaurarla vuelven datos ya borrados | Todos los módulos | Alta / baja | Pocos accesos, copia cifrada y que vence a los 30 días. Después de restaurar se repiten los borrados | Se restaura una copia y se busca una cuenta borrada | FINAL-4. Planeado |
| 22 | Se pide borrar la cuenta y queda una parte | Todos los módulos | Media / media | Cada módulo confirma lo suyo. Un aviso que llega tarde no vuelve a crear datos | Después de borrar, se buscan sus datos personales en todas las tablas. Los resultados quedan, [unidos solo al número de cuenta](decisiones/2026-12-26-borrado-y-privacidad.md) | MONO-12, WEB-10, MICRO-8. Planeado |
| 23 | Un cambio de la administradora no queda anotado, o alguien edita el registro | Administración: auditoría | Media / media | El cambio y su aviso se guardan juntos: si uno falla, no queda ninguno. El programa solo puede agregar | Se intenta editar y borrar un renglón, y se hace fallar el aviso | ADMIN-2, ADMIN-8. Planeado |
| 24 | El mismo envío llega dos veces y duplica una cuenta, un resultado o puntos | Identidad, Aprendizaje, Comunidad | Media / media | Una clave por envío, ligada a la cuenta y única en la base | Dos envíos iguales y simultáneos dejan un solo resultado | MONO-11, MICRO-4, COMU-3. Planeado |
| 25 | Con los servicios separados, llaman a uno sin pasar por la puerta de entrada | Todos los servicios | Alta / baja | Solo la puerta queda a la vista. Cada servicio comprueba el token y tiene su propia base | Un pedido directo, sin token, recibe un rechazo en cada servicio | MICRO-3, MICRO-6, MICRO-7. Planeado |
| 26 | Una página técnica o un error muestra datos internos | Backend | Media / media | Se publica solo el chequeo de salud, sin detalles. Los errores dan un mensaje general y un número para buscarlo | Pruebas de cada página técnica y de un error provocado | MONO-13, MONO-14. Parcial: [el chequeo de salud no muestra detalles](../services/monolito/README.md) y tiene pruebas |

### Para no olvidar nada

Se usó STRIDE, una [lista de Microsoft](https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats) con seis tipos de amenaza.

| Pregunta | Amenazas |
|---|---|
| ¿Pueden hacerse pasar por otra persona? | 1, 3, 6, 8 |
| ¿Pueden cambiar algo que no deben? | 5, 7, 11, 14, 15, 17, 24 |
| ¿Pueden negar lo que hicieron? | 23 |
| ¿Pueden ver algo que no deben? | 2, 9, 13, 16, 19, 20, 21, 22, 26 |
| ¿Pueden dejar algo sin funcionar? | 10, 18 |
| ¿Pueden tener más permisos? | 4, 25 |

La 12 es abuso entre personas y no entra en esa lista.

## 4. Lo que se sumó al plan

Al escribir este documento, ninguna tarea pedía esto. El 2026-12-26 la dueña del proyecto decidió sumarlo: cada cosa es ahora una condición para cerrar la tarea que figura en su fila. Sigue planeado: nada de esto está hecho, salvo el control de la 5, que falta probar con un PR.

**Amenazas de la sección 3 que ningún criterio nombraba:**

| Amenaza | Tarea |
|---|---|
| 5, inyección SQL | MONO-3 |
| 7, textos con scripts | MONO-12, WEB-1 |
| 9, saber si un email existe | MONO-5, MONO-7 |
| 13, descarga en manos ajenas | MONO-12 |
| 18, dejar afuera a la dueña de una cuenta | MONO-6 |
| 21, copias: acceso, cifrado y vencimiento | FINAL-4 |
| 26, errores con datos internos | MONO-14 |

**Lo que no está en la sección 3:**

| N.º | Qué se pide | Grave / probable | Tarea |
|---|---|---|---|
| F1 | Rechazar contraseñas de menos de 15 caracteres o de una lista de prohibidas (D1) | Alta / alta | MONO-5 |
| F2 | Impedir que otro sitio haga que tu navegador mande un pedido con tu cookie (*CSRF*): no apagar la protección de Spring Security, y usar `SameSite`, que limita cuándo viaja la cookie | Alta / media | MONO-5 |
| F3 | Que la cuenta administradora se cree fuera de la web y use un segundo paso, como todas (D6, D9) | Alta / media | ADMIN-1, MONO-19 |
| F4 | Volver a pedir la contraseña o un código para cambiar el email o descargar los datos, y avisar al email anterior. Para borrar la cuenta, pedir el código de seguridad y avisar por email. Para cambiar el segundo paso, pedir un código de ese paso o uno de respaldo, y avisar por email a la persona. Avisar también cada vez que cambia la contraseña | Alta / media | MONO-7, MONO-12, MONO-19 |
| F5 | HTTPS, la conexión cifrada, y reglas que limiten qué corre en la página (*CSP*) | Alta / media | WEB-1, FINAL-6 |
| F6 | Una edad mínima para las conversaciones. Conviene consultarlo con alguien que sepa de leyes | Alta / media | WEB-10, COMU-8 |
| F7 | Que una cuenta sin verificar venza, para que nadie deje ocupado un email ajeno | Media / alta | MONO-4, MONO-7 |
| F8 | Pasos ante una filtración y alertas de ataques | Alta / baja | FINAL-7 |
| F9 | Una clave por servicio en la mensajería, para que nadie invente un aviso | Alta / baja | MICRO-4 |
| F10 | Mandar lo mínimo a las empresas de email, SMS y "no soy un robot", con un tope de gasto | Media / media | WEB-10, COMU-7 |
| F11 | Revisar los enlaces de estudio: uno puede cambiar de dueño y llevar a un sitio malo | Media / media | ADMIN-2 |
| F12 | Un `SECURITY.md` que diga cómo avisar una falla en privado | Media / media | FINAL-2 |

## 5. Riesgos que se aceptan por ahora

Estado: **propuesto**, salvo el primero y el último, que salen de D8 y D11 y valen también al publicar. Los otros cuatro valen mientras el sitio no esté publicado. Antes de publicar, cada uno de esos se vuelve a decidir.

| Riesgo | Por qué se acepta | Se decide de nuevo en |
|---|---|---|
| Las respuestas correctas [están en el repo público](../services/contenido-inicial/README.md). Ocultarlas en la API no frena a quien las busque ahí | El sitio es para practicar: quien las mira se engaña solo. El ranking va a avisar que es un juego y no certifica nada | Ya se decidió: D8 |
| El sitio original tiene [fallas conocidas](../infra/legacy/README.md#fallas-del-sitio-original), de seguridad y del programa. De seguridad: guarda las claves sin cifrar y escribe en los logs los datos de todos los usuarios. Del programa: se traba en el cuarto intento de inicio de sesión | Sería un riesgo solo si alguien lo publicara, porque otras personas podrían aprovecharlas. Hoy se ve solo desde la máquina donde se levanta, con datos inventados | WEB-8, cuando se retira |
| En local no hay HTTPS | El sitio no sale de la máquina | FINAL-6 |
| Un ataque con muchísimos pedidos puede dejar el sitio sin responder. El servidor atiende una cantidad limitada a la vez: si se llena de pedidos falsos, no les contesta a las personas. El sitio deja de andar, pero eso solo no roba ni borra datos | No hay nada publicado. El límite de intentos no alcanza para frenarlo: al publicar hace falta [ayuda de la nube](#8-recomendaciones-para-publicar) | FINAL-6 |
| Al terminar el registro se sabe si un nombre de usuario está ocupado | Tiene que ser único y hay que poder elegir otro. Se ve recién después de verificar el email, y no dice de quién es. Con el email no va a pasar (D2, D10) | MONO-12, si el alias público es el nombre de usuario |
| Puede haber dos usuarios casi iguales, como `pena` y `peña`. Alguien puede usarlo para hacerse pasar por otra persona | Son nombres distintos en español, y cada persona puede usar el suyo. Las letras de otros alfabetos que se ven iguales no se admiten | Ya se decidió: D11. Conviene mirarlo en COMU-6, cuando otras personas vean los nombres |

## 6. Decisiones tomadas

Las tomó la dueña del proyecto el 2026-12-26; D10 y D11, el 2026-12-27. Todavía no están programadas.

| N.º | Pregunta | Opciones | Qué se eligió y por qué | Se aplica en |
|---|---|---|---|---|
| D1 | ¿Qué largo mínimo tiene la contraseña? | a) 15 caracteres. b) 8 | a, con una lista de contraseñas prohibidas y sin exigir símbolos. NIST, el organismo de estándares de Estados Unidos, pide siempre la lista y no exigir símbolos. Los 15 caracteres los pide si la contraseña es lo único que se usa para entrar. Con un segundo paso admite desde 8. Los 15 se eligieron antes de D9: se confirman antes de MONO-5 | MONO-5 |
| D2 | ¿Qué se responde al registrarse si el email ya tiene cuenta? | a) Lo mismo que siempre, y se avisa a ese email. b) "Ya existe" | a. La b revela quién usa el sitio | MONO-5, MONO-7 |
| D3 | ¿Cada cuánto hay que volver a entrar? El plazo corre desde el ingreso, aunque la sesión se use todos los días: renovar el token no lo reinicia | a) 30 días. b) 7 días. c) Un día | Cuentas comunes: a. Administradora: c, y cierre tras una hora sin uso. NIST recomienda hasta 30 días en su nivel básico, sin segundo paso. En el nivel siguiente, con segundo paso, recomienda hasta un día y una hora sin uso. La administradora cumple eso. Los 30 días de las cuentas comunes se eligieron antes de D9, que también les pide un segundo paso, y son más de lo que NIST recomienda en ese caso: se confirman antes de MONO-5 | MONO-5 |
| D4 | Si Google o GitHub traen un email que ya tiene cuenta, ¿qué pasa? | a) Se pide entrar a la cuenta y ahí se une. b) Se une sola si los dos están verificados | a. Prueba que las dos son tuyas | MONO-8 |
| D5 | ¿Cuándo se ven la correcta y su explicación? MONO-9 muestra la correcta al terminar. APREN-2 mostraba la explicación "después de responder", y no aclaraba si era cada pregunta o todo el cuestionario | a) Todo al terminar. b) Después de cada una, y esa respuesta ya no se cambia | a, también para la explicación de APREN-2. La b cambia MONO-9 y no sirve para exámenes ni duelos | MONO-9, APREN-2 |
| D6 | ¿La administradora usa un segundo paso? | a) Sí, desde que existe el panel. b) Sí, antes de publicar. c) No | a. Es una sola cuenta y puede ver casi todo. Con D9 lo usan todas las cuentas | MONO-19 |
| D7 | ¿Repetir un cuestionario suma puntos? | a) Solo la primera vez. b) Cada vez menos. c) Siempre igual | a. Después de terminar ya se conocen las respuestas | COMU-3 |
| D8 | ¿Qué se hace con las respuestas públicas cuando haya ranking? | a) Se acepta, también al publicar. b) Preguntas nuevas, fuera del repo, para ligas y duelos | a para empezar, avisando que el ranking es un juego y no certifica nada | COMU-10 |
| D9 | ¿Con qué se hace el segundo paso y quién lo usa? | a) Una aplicación de códigos, como Google Authenticator. b) SMS. c) Los dos. Quién: todas las cuentas, o solo la administradora | a, y obligatorio en todas las cuentas, también al entrar con Google o GitHub. OWASP recomienda pedirlo a todas las personas. El costo: suma un paso a quien recién empieza, y hace falta un celular o un programa de códigos en la computadora. La aplicación es gratis y funciona sin señal. NIST trata el SMS como un método restringido, y OWASP desaconseja usarlo donde hay datos personales. Por eso el SMS sirve solo para validar el celular, no para entrar. Al configurarlo se dan códigos de respaldo, que sirven una vez cada uno, por si se pierde el celular. La clave que comparten la aplicación y el servidor se guarda cifrada | MONO-19, MONO-8 |
| D10 | ¿Qué se pide primero al registrarse? | a) El email; usuario y contraseña, después de verificarlo. b) Todo junto | a. Con la b, el nombre de usuario [delata si un email tiene cuenta](modelo-de-datos.md#el-registro) | MONO-5, MONO-7 |
| D11 | ¿Qué nombres de usuario se admiten, y cuáles son el mismo? | Letras: a) una lista cerrada. b) Cualquiera. Acentos y eñe: c) no distinguen. d) Distinguen | a y d. La lista evita letras de otros alfabetos que se ven iguales. `pena` y `peña` son dos nombres. Las mayúsculas no distinguen | MONO-5 |

Siguen abiertas:

- Cómo recupera su cuenta quien pierde el celular y los códigos de respaldo. Se define antes de MONO-19.
- Los detalles de [borrado y privacidad](modulos.md#falta-definir) que faltan. Lo principal [ya se decidió](modulos.md#decisiones-tomadas).

## 7. Cuándo se revisa

- **Al separar los servicios:** en MICRO-1 por los límites; en MICRO-3 y MICRO-4 por la puerta de entrada y la mensajería; en MICRO-5, MICRO-6 y MICRO-7 con cada servicio; en MICRO-8 por el borrado y la descarga. En MICRO-13, si los límites de intentos pasan a la caché, hay que decidir qué pasa cuando se apaga.
- **Antes de publicar,** en FINAL-2, junto con los riesgos de la sección 5.
- **Con cada dato personal nuevo,** antes de guardarlo, y con cada empresa externa que se sume.
- **Después de una falla de seguridad.**

Al cerrar una tarea que figura acá, se actualiza su estado con la prueba que lo demuestra.

## 8. Recomendaciones para publicar

**Hoy Infotest no es una plataforma en producción.** Funciona solo en una máquina local. Lo que sigue son recomendaciones para fortalecer la seguridad si algún día se publica. Nada está hecho ni contratado, y el proveedor se elige en FINAL-6.

La **nube** son servidores y servicios que se alquilan a otra empresa. Esa empresa cuida sus máquinas. Configurar bien lo que se alquila, y el código, siguen siendo tarea del proyecto.

| Configuración | Contra qué | Qué parte resuelve | Qué sigue siendo del código o del proyecto |
|---|---|---|---|
| Protección contra muchos pedidos: una red intermedia (*CDN*) y un filtro *anti-DDoS* | Sección 5: muchísimos pedidos | Reparte los pedidos y descarta muchos de los falsos antes de que lleguen al servidor | Que ninguna operación sea tan pesada que pocos pedidos alcancen para trabarlo |
| Filtro de pedidos (*WAF*) con límite por origen | 1, 3, 5, 7, 10 | Frena ataques conocidos y a quien repite demasiado desde un mismo lugar | Consultas con parámetros, textos que se muestran como texto y límites por cuenta y por destino. El filtro no reconoce todo |
| HTTPS administrado por el proveedor | 6, F5. Sección 5: sin HTTPS | Cifra lo que viaja y renueva el certificado, que es lo que prueba qué sitio es | Que la cookie viaje solo por HTTPS, y las reglas de la página (CSP) |
| Base y servicios internos sin acceso desde internet | 25 | Desde afuera se llega solo a la puerta de entrada | Que cada servicio compruebe el token igual |
| Permisos mínimos: cada persona y cada programa accede solo a lo que necesita | 16, 21 | Una clave robada sirve para menos cosas, y pocos llegan a las copias | Decidir quién necesita qué, y revisarlo |
| Segundo paso en la cuenta de la nube, que es aparte de las cuentas del sitio | 21 | Con la contraseña sola no se entra a la cuenta que maneja los servidores y las copias | Activarlo en cada cuenta que pueda entrar |
| Claves en un gestor de secretos, un lugar cifrado hecho para guardarlas | 16 | Las claves no quedan en archivos sueltos, y se ve quién las usó | No escribirlas en el código ni en los logs, y cambiar la que se escape |
| Copias cifradas y con vencimiento | 21 | Una copia robada no se lee sin su clave, y las viejas se borran solas | Repetir los borrados después de restaurar, y probar que la copia sirve |
| Registro de accesos y alertas | F8 | Avisa cuando pasa algo raro. No lo frena | Decidir qué se avisa, y tener escritos los pasos a seguir |
| Tope de gasto | Sección 5: muchísimos pedidos | Avisa o corta, según el proveedor, si un ataque hace crecer el gasto | Comprobar si el tope corta o solo avisa. Si corta, el sitio también se detiene |

**Cuánto cubre:** ayuda con 9 de las 26 amenazas de la sección 3, 2 de las 12 cosas F de la sección 4 y 2 de los 6 riesgos de la sección 5. En todas resuelve una parte, no el problema entero.

**Lo que la nube no arregla:** que una cuenta vea datos ajenos (2), que consiga permisos de más (4) o que haga trampa (11). Para la nube son pedidos normales. Eso lo tiene que rechazar el código.

## 9. Fuentes

Consultadas el 2026-12-26, en las partes que se usan. Lo que no figura sale de leer este proyecto y su plan.

| Para | Fuente |
|---|---|
| Método | [OWASP, modelado de amenazas](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html) |
| 1, 9, 18, D1, D2 | OWASP: [autenticación](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) y [guardar contraseñas](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). [Spring Security, contraseñas](https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html). [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) |
| 2, 4 | OWASP: [permisos](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [datos ajenos](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html) y [campos de más](https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html). [Spring Security, permisos por método](https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html) |
| 3, 10 | [OWASP, contraseña olvidada](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) y NIST SP 800-63B-4 |
| 5 | [OWASP, inyección SQL](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html) |
| 6, D3 | [OWASP, sesiones](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), [RFC 8725, JWT](https://www.rfc-editor.org/rfc/rfc8725), [RFC 9700, renovación de tokens](https://www.rfc-editor.org/rfc/rfc9700) y NIST SP 800-63B-4, secciones 2.1.3, 2.2.3 y 5.2 |
| 7, F5 | OWASP: [XSS](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html) y [CSP](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html) |
| 8 | [Google, OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) y [GitHub, emails de una cuenta](https://docs.github.com/en/rest/users/emails) |
| 14 | [OWASP, fórmulas en planillas](https://owasp.org/www-community/attacks/CSV_Injection) |
| 15, 16, F12 | [GitHub, uso seguro de Actions](https://docs.github.com/en/actions/reference/security/secure-use) y [OWASP, seguridad del pipeline](https://cheatsheetseries.owasp.org/cheatsheets/CI_CD_Security_Cheat_Sheet.html) |
| 20, 23 | [OWASP, logs](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) |
| 21 | [OWASP, bases de datos](https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html) |
| 25, F9 | [OWASP, microservicios](https://cheatsheetseries.owasp.org/cheatsheets/Microservices_Security_Cheat_Sheet.html) |
| 26 | [Spring Boot, páginas técnicas](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html) |
| F2 | [OWASP, CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) y [Spring Security, CSRF](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html) |
| 1, F3, F4, D6, D9 | [OWASP, segundo paso](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html), NIST SP 800-63B-4, secciones 3.1.3.3 y 3.2.9, y [RFC 6238, cómo se calculan los códigos de la aplicación](https://www.rfc-editor.org/rfc/rfc6238) |
| Sección 8 | OWASP: [nube](https://cheatsheetseries.owasp.org/cheatsheets/Secure_Cloud_Architecture_Cheat_Sheet.html), [ataques con muchos pedidos](https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html), [WAF](https://community.owasp.org/Web_Application_Firewall), [HTTPS](https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html), [secretos](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html), [bases de datos](https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html) y [logs](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html). [CISA, cómo funciona un ataque con muchos pedidos](https://www.cisa.gov/news-events/news/understanding-denial-service-attacks). Como ejemplos, sin elegir proveedor: AWS, [permisos y segundo paso](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) y [qué cuida cada parte](https://aws.amazon.com/compliance/shared-responsibility-model/); Google Cloud, [topes de gasto](https://docs.cloud.google.com/billing/docs/how-to/budgets) |

[Volver a docs](README.md)
