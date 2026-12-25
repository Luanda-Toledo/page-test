# React con TypeScript 6.0.3 para las pantallas

- **Estado:** propuesta
- **Fecha:** 2026-12-25
- **Quién decidió:** la dueña del proyecto
- **Tarea:** BASE-6, su código en el plan del proyecto
- **Motivos:** propuesta; falta que la dueña del proyecto los confirme

## Problema

Las pantallas actuales son JSP: páginas que arma el servidor, con las preguntas, el diseño y las reglas mezclados. Cada uno de los 9 cuestionarios tiene su propia función `corregir()`, como se ve en [sus archivos](../../legacy/src/main/webapp/WEB-INF/paginas/preguntas/). Un arreglo en la forma de corregir hay que repetirlo en todos.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| Seguir con JSP | Las pantallas ya existen | Spring Boot recomienda [evitarlas si se puede](https://docs.spring.io/spring-boot/reference/web/servlet.html), y no funcionan si el programa se empaqueta como jar ejecutable: un solo archivo que trae el programa y su servidor |
| React con JavaScript | No hay que aprender TypeScript | Muchos errores de tipos aparecen recién al usar la página |
| React con TypeScript 7 | Es la versión más nueva | El analizador de código [typescript-eslint](https://typescript-eslint.io/users/dependency-versions/) todavía no la admite |
| React con TypeScript 6.0.3 | La admite ese analizador | No es la última versión |

## Decisión

React con TypeScript 6.0.3.

- **React** arma la pantalla con [componentes que se reutilizan](https://react.dev/learn/thinking-in-react). Un cuestionario puede ser un solo componente que recibe las preguntas, en vez de 9 pantallas parecidas.
- **TypeScript** avisa muchos errores antes de ejecutar el código, por ejemplo un dato que falta. React [documenta cómo usarlos juntos](https://react.dev/learn/typescript).
- **La 6.0.3 y no la 7**, porque typescript-eslint admite desde la 4.8.4 hasta antes de la 6.1.0. Ese analizador busca errores comunes sin ejecutar el programa.

## Consecuencias

- **Se gana:** el diseño y las preguntas quedan separados, y un arreglo se hace una sola vez.
- **Se pierde:** se agrega un paso para compilar, y las pantallas y el backend pasan a ser dos programas que tienen que ponerse de acuerdo.
- **Hay que cambiar:** todas las pantallas se rehacen. Está planeado; hoy [`apps/`](../../apps/README.md) no tiene código.
- **Hay que cuidar:** React no esconde las respuestas correctas, porque todo lo que llega al navegador se puede ver. Está planeado que la nota se calcule en el servidor.

## Cuándo revisarla

- Cuando typescript-eslint admita TypeScript 7.
- Antes de crear la aplicación, para confirmar las versiones.
