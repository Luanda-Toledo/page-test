# Flujos del sitio original

Qué hace hoy el [sitio original](../../legacy/README.md), paso a paso.

1. [Entrar al sitio](#1-entrar-al-sitio)
2. [Registro](#2-registro)
3. [Inicio de sesión](#3-inicio-de-sesión)
4. [Cuestionarios](#4-cuestionarios)
5. [Zona de usuarios](#5-zona-de-usuarios)

## Antes de leer

- **Servlet:** una clase de Java que recibe un pedido del navegador y lo responde.
- **JSP** (JavaServer Pages): una página HTML que el servidor completa con Java antes de enviarla.
- **Sesión:** datos que el servidor recuerda de cada visitante entre una página y otra.
- **GET y POST:** dos formas de pedirle algo al servidor. En GET, los datos van a la vista en la dirección. En POST, van adentro del pedido.

Las clases están en [`legacy/src/main/java/`](../../legacy/src/main/java/). Las páginas, en [`legacy/src/main/webapp/`](../../legacy/src/main/webapp/); las que se nombran con una carpeta, como `masPag/inicio.jsp`, están en [`WEB-INF/paginas/`](../../legacy/src/main/webapp/WEB-INF/paginas/).

Cada falla dice de dónde sale:

- **Conocida:** ya está explicada en [Fallas del sitio original](../../infra/legacy/README.md#fallas-del-sitio-original). Acá solo se nombra.
- **Comprobada:** se vio con el sitio funcionando.
- **Deducida:** sale de leer el código. No se probó.

El esquema original de la base no está en el repo: la de Docker usa uno deducido del código. Está explicado en [Base de datos](base-de-datos.md).

## 1. Entrar al sitio

**Para qué sirve:** muestra la página de entrada, con tres pestañas: Inicio, Registrarse e Iniciar Sesion. El registro y varios enlaces vuelven a este flujo.

```mermaid
flowchart TD
    A["Visitante abre el sitio"] --> B["index.jsp"]
    B -->|"abre otra dirección"| C["ServletControlador.doGet"]
    C --> D{"¿Qué dice accion?"}
    D -->|"nada o algo desconocido"| E["accionDefault"]
    D -->|"un cuestionario"| F["Flujo 4: cuestionarios"]
    D -->|"redmenu o pregresp"| G["Flujo 5: zona de usuarios"]
    E --> H["UsuarioDao.listar lee todos los usuarios"]
    H -->|"con conexión"| I["Escribe la lista en los logs y la guarda en la sesión"]
    I --> J["usuarios.jsp: las tres pestañas"]
    H -->|"sin conexión"| K["Error 500"]
```

**Pasos**

1. `index.jsp` le indica al navegador que pase a `/ServletControlador`.
2. `ServletControlador.doGet` mira el parámetro `accion`. Si falta o no lo conoce, llama a `accionDefault`.
3. `accionDefault` pide todos los usuarios con `UsuarioDao.listar`, los guarda en la sesión y redirige a `usuarios.jsp`.
4. `usuarios.jsp` incluye `elementos/cabecero.jsp`, que arma las pestañas con `masPag/inicio.jsp`, `masPag/registrarse.jsp` y `masPag/inicioSesion.jsp`.
5. En Inicio, `elementos/listaTest.jsp` muestra las 9 tarjetas de los cuestionarios.

**Reglas de hoy**

- La entrada se ve sin cuenta.
- La sesión vence a los 30 minutos sin uso (`web.xml`).

**Fallas**

- Conocida: cada carga escribe en los logs los datos de todos los usuarios, con sus claves.
- Conocida: sin conexión a la base, el inicio da error 500.
- Conocida: la imagen de la tarjeta de HTML ya no existe.
- Deducida: la lista completa, con las claves, también queda en la sesión de cada visitante, del lado del servidor. Ninguna página la usa: la consulta sobra.

## 2. Registro

**Para qué sirve:** crea una cuenta.

```mermaid
flowchart TD
    A["Pestaña Registrarse"] --> B{"¿El navegador acepta los campos?"}
    B -->|"no"| A
    B -->|"sí: POST con accion=insertar"| C["ServletControlador.doPost"]
    C --> D["insertarUsuario arma un Usuario"]
    D --> E["UsuarioDao.insertar"]
    E -->|"guardó"| F["Escribe en los logs cuántas filas guardó"]
    E -->|"la base rechazó los datos"| F
    E -->|"sin conexión"| H["Error 500"]
    F --> G["accionDefault: vuelve a la entrada, sin mensaje"]
```

**Pasos**

1. La persona completa el formulario de `masPag/registrarse.jsp`.
2. El navegador controla los campos y envía el formulario.
3. `ServletControlador.doPost` recibe `accion=insertar` y llama a `insertarUsuario`.
4. `insertarUsuario` arma un `Usuario` y lo guarda con `UsuarioDao.insertar`.
5. Llama a `accionDefault`, que vuelve a la entrada. La sesión no queda iniciada: hay que ir a Iniciar Sesion.

**Reglas de hoy**

- Obligatorios: nombre, apellido, nombre de usuario, email y contraseña.
- Opcionales: teléfono, sexo (masculino o femenino) y edad, que es texto libre.
- El email tiene que tener forma de email.
- Solo el navegador controla estas reglas.

**Fallas**

- Conocida: la clave se guarda sin cifrar.
- Conocida: se puede repetir el nombre de usuario.
- Deducida: el servidor no controla nada. Un pedido armado a mano puede crear una cuenta sin los campos obligatorios. Vale con la base de Docker, cuyo [esquema](../../infra/legacy/db/01-esquema.sql) es deducido: la original pudo rechazarlo.
- Deducida: el código tampoco controla si el email ya está usado.
- Deducida: sin conexión a la base, da error 500, igual que la entrada.
- Deducida: no se avisa el resultado. Si la base rechaza los datos, `UsuarioDao.insertar` lo anota en los logs y la persona ve lo mismo que si hubiera salido bien.
- Deducida: no se pide un largo mínimo de contraseña ni repetirla. Un error al escribirla deja la cuenta inaccesible, porque tampoco hay forma de recuperarla.

## 3. Inicio de sesión

**Para qué sirve:** comprueba el usuario y la clave, y abre la zona de usuarios.

```mermaid
flowchart TD
    A["Pestaña Iniciar Sesion"] -->|"POST a /Iniciar"| B["IniciarSesion.processRequest"]
    B --> C["Consultas.autenticacion"]
    C --> D{"¿Hay una fila con ese usuario y esa clave?"}
    D -->|"sí"| E["Guarda nombreusuario en la sesión"]
    E --> F["usuarios/menuUsuario.jsp"]
    D -->|"no, o falló la consulta"| G["usuarios.jsp, sin aviso"]
    C -->|"cuarto intento"| H["Se queda esperando una conexión"]
```

**Pasos**

1. La persona completa el formulario de `masPag/inicioSesion.jsp`, que se envía a `/Iniciar`.
2. `web.xml` asigna esa dirección a `IniciarSesion`. Su método `processRequest` llama a `Consultas.autenticacion`.
3. `autenticacion` busca en la base una fila con ese usuario y esa clave.
4. Si existe, `processRequest` guarda `nombreusuario` en la sesión y muestra `usuarios/menuUsuario.jsp`. La dirección sigue siendo `/Iniciar`.
5. Si no existe, redirige a `usuarios.jsp`.

**Reglas de hoy**

- Se entra con el nombre de usuario, no con el email.
- De la cuenta, la sesión solo recuerda el nombre de usuario, tal como la persona lo escribió.
- No hay un límite de intentos pensado como protección, ni bloqueo de cuentas.

**Fallas**

- Conocida: el sitio se traba en el cuarto intento, con clave buena o mala.
- Conocida: la clave se acepta en mayúsculas o minúsculas indistintamente.
- Conocida: con la clave mala vuelve a la entrada sin avisar.
- Deducida: si la base falla, se ve lo mismo que con la clave mala, porque `autenticacion` responde `false` en los dos casos.
- Deducida: `/Iniciar` también acepta GET. Si alguien lo usa así, la clave queda a la vista en la dirección y en el historial. Además, abrir esa dirección sin datos cuenta como uno de los intentos que traban el sitio.
- Deducida: recargar la página después de entrar vuelve a enviar el formulario y cuenta como otro intento.
- Deducida: al entrar se sigue usando la sesión que ya estaba, con el mismo identificador. Si otra persona lo conocía de antes, queda dentro de la cuenta. Este ataque se llama *fijación de sesión*.
- Deducida: no hay forma de cerrar la sesión. En el servidor dura hasta que vence. Al cerrar el navegador normalmente se pierde la *cookie*, el dato que lo une a esa sesión, y hay que entrar de nuevo.

## 4. Cuestionarios

**Para qué sirve:** practicar un tema y ver el resultado en el momento.

```mermaid
flowchart TD
    A["Tarjeta o menú"] -->|"GET con accion"| B["ServletControlador.doGet"]
    B --> C["Página de test/ con las preguntas de preguntas/"]
    C --> D["La persona elige opciones"]
    D --> E["Botón VER RESULTADOS"]
    E --> F["corregir, en el navegador"]
    F --> G["Aciertos, fallos, sin responder, puntuación y porcentaje"]
    G -->|"cambia una respuesta"| D
    G --> H["Volver al Inicio"]
    G --> I["Volver a Intentar"]
    G --> J["Siguiente test"]
```

**Pasos**

1. El enlace lleva una `accion`. `ServletControlador.doGet` llama al método del mismo nombre, que muestra la página de `test/`.
2. Esa página junta `elementos/CabeceroTests.jsp`, las preguntas y `elementos/piePagina.jsp`.
3. "VER RESULTADOS" llama a `corregir`, una función de JavaScript que está en el archivo de preguntas.
4. `corregir` mira cada opción, suma y muestra el resultado más abajo. El servidor no se entera.
5. Al final hay enlaces para volver a la entrada, repetir o pasar al siguiente.

Van en el orden en que se encadenan. Del último se vuelve al primero.

| Cuestionario | `accion` y método | Página | Preguntas | Cantidad |
|---|---|---|---|---|
| Java | `redtjava` | `test/tjava.jsp` | `preguntas/TestJava.jsp` | 33 |
| JavaScript | `redtjs` | `test/tjscript.jsp` | `preguntas/TestJS.jsp` | 18 |
| CSS | `redtcss` | `test/tcss.jsp` | `preguntas/TestCSS.jsp` | 10 |
| HTML | `redthtml` | `test/thtml.jsp` | `preguntas/TestHTML.jsp` | 10 |
| Programación | `redtprog` | `test/tprog.jsp` | `preguntas/TestProgramacion.jsp` | 29 |
| Página web | `redtpagweb` | `test/tpagweb.jsp` | `preguntas/TestPaginaWeb.jsp` | 14 |
| Software | `redtsoft` | `test/tsoft.jsp` | `preguntas/TestSoftware.jsp` | 10 |
| Hardware | `redthard` | `test/thard.jsp` | `preguntas/TestHardware.jsp` | 10 |
| Internet | `redtinter` | `test/tinter.jsp` | `preguntas/TestInternet.jsp` | 30 |

**Reglas de hoy**

- No hace falta una cuenta y no se guarda ningún resultado.
- Las preguntas salen siempre en el mismo orden y no hay límite de tiempo. Se elige una sola opción por pregunta.
- Se puede pedir el resultado sin responder todo, y pedirlo otra vez después de cambiar respuestas.

El puntaje usa la misma regla en los 9. Se comprobó ejecutando `corregir` con cada opción de cada pregunta. Las excepciones son las tres primeras fallas de abajo.

| Respuesta | Puntos |
|---|---|
| Correcta | 1 |
| Incorrecta | 0 |
| Sin responder | -0,5 |

- **Puntuación:** la suma. Si da menos de cero, se muestra 0.
- **Porcentaje:** puntuación × 100 ÷ cantidad de preguntas, redondeado al entero más cercano.

Por ejemplo, en CSS, 9 correctas y una sin responder dan 8,5 puntos y 85 %. En cambio, 9 correctas y una incorrecta dan 9 puntos y 90 %: dejar en blanco es peor que equivocarse. La página no lo explica.

**Fallas**

- Conocida: en Java 4 y Programación 4, la opción d da `NaN` en vez de la nota.
- Conocida: en Programación 2, la opción a cuenta como acierto pero suma 0 puntos.
- Conocida: Internet 29 y 30 se pisan entre sí.
- Comprobada: en CSS 8, la opción c, que es incorrecta, no se puede marcar con el mouse. Con el teclado sí. Su etiqueta apunta a `p3231`, que no existe, en vez de a `p231`.
- Deducida: las respuestas correctas viajan al navegador dentro de `corregir`, así que se pueden ver antes de responder. Para practicar alcanza; para un ranking, no.

El contenido de las preguntas se revisó al pasarlas a datos: ver [qué se corrigió](../../services/contenido-inicial/README.md#qué-se-corrigió).

## 5. Zona de usuarios

**Para qué sirve:** dar material para estudiar y las respuestas de los cuestionarios a quien tiene una cuenta.

```mermaid
flowchart TD
    A["Inicio de sesión correcto"] --> C["usuarios/menuUsuario.jsp"]
    B["Menú: Inicio"] -->|"accion=redmenu"| C
    C --> D{"elementos/alerta.jsp: ¿hay nombre en la sesión?"}
    D -->|"sí"| E["Saludo, menú y enlaces para estudiar"]
    D -->|"no"| F["Error 500"]
    E -->|"accion=pregresp"| H["elemUsuario/PregYResp.jsp"]
    E -->|"menú Cuestionarios"| J["Flujo 4: cuestionarios"]
    H --> J
    J -->|"Volver al Inicio"| K["Entrada pública, no la zona de usuarios"]
```

**Pasos**

1. Se llega al iniciar sesión o con `accion=redmenu`, que atiende el método `redmenu`. En los dos casos se muestra `usuarios/menuUsuario.jsp`.
2. Esa página incluye el menú (`usuarios/cabeceroUsuario.jsp`), el saludo (`elementos/alerta.jsp`), el contenido (`usuarios/contenidoUsuario.jsp`) y el pie (`usuarios/piepagUsuario.jsp`).
3. El contenido trae `elemUsuario/contPrinInicio.jsp`: una tabla por cada uno de los 9 temas, con enlaces a videos, páginas y PDF.
4. "Preguntas y Respuestas" usa el método `pregresp`, que muestra `elemUsuario/PregYResp.jsp`.
5. Esa página incluye `elemUsuario/contenidoRespuestas.jsp`: un bloque desplegable por tema, con los archivos de `respuestas/`, y enlaces a los 9 cuestionarios.

**Reglas de hoy**

- El saludo usa el nombre guardado en la sesión.
- La zona es igual para todas las cuentas, salvo el saludo. No hay roles ni progreso.
- El sitio dice que hay que registrarse para ver las respuestas, pero no lo controla.

**Fallas**

- Conocida: abrir el menú sin haber iniciado sesión da error 500.
- Deducida: pasa lo mismo al volver al menú con la sesión vencida, por la misma causa: `elementos/alerta.jsp` no contempla que falte el nombre.
- Conocida: Preguntas y Respuestas se ve sin iniciar sesión.
- Conocida: el nombre de usuario se muestra sin escapar.
- Comprobada: "Perfil" no lleva a ningún lado. No hay página para ver ni cambiar los datos de la cuenta.
- Deducida: `UsuarioDao` tiene `encontrar`, `actualizar` y `eliminar`, pero nadie los llama.
- Deducida: desde un cuestionario no hay enlace para volver a esta zona. "Volver al Inicio" lleva a la entrada pública, que ofrece iniciar sesión otra vez.
- Comprobada: en las respuestas de Java, las preguntas 20 y 32 dicen "no corresponde", al revés que en el cuestionario. Así, la respuesta que muestran queda mal.
- Comprobada: en las respuestas de HTML, a la pregunta 4 le falta `<!DOCTYPE>`, porque el navegador lo toma como código.
- Comprobada: en las respuestas de Software, la 4 y la 5 están en el orden inverso al del cuestionario.

[Volver al sitio original](README.md)
