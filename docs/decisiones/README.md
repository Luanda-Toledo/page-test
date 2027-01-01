# decisiones

Acá está el porqué de las decisiones importantes del proyecto: qué problema había, qué opciones existían, qué se eligió y qué se pierde con eso. Sirve para entender el proyecto sin tener que adivinar, y para no volver a discutir lo mismo sin un dato nuevo.

## Índice

| Fecha | Decisión | Estado |
|---|---|---|
| 2026-12-25 | [Java 25 para el backend nuevo](2026-12-25-java.md) | aceptada |
| 2026-12-25 | [Spring Boot 4.2.1 como framework del backend](2026-12-25-spring-boot.md) | aceptada |
| 2026-12-25 | [React con TypeScript 6.0.3 para las pantallas](2026-12-25-react-typescript.md) | aceptada |
| 2026-12-25 | [Un solo repositorio para todo (monorepo)](2026-12-25-monorepo.md) | aceptada |
| 2026-12-25 | [Base nueva, desde cero, con MySQL 9.7.4.1](2026-12-25-base-nueva-mysql.md) | aceptada |
| 2026-12-26 | [Storybook para el catálogo y un paquete propio para el diseño](2026-12-26-storybook.md) | aceptada |
| 2026-12-26 | [Controles automáticos en cada PR, con GitHub Actions](2026-12-26-controles-automaticos.md) | aceptada |
| 2026-12-26 | [Un monolito dividido en cinco módulos](2026-12-26-monolito-por-modulos.md) | aceptada |
| 2026-12-26 | [Límite de Identidad: quién es cada persona](2026-12-26-modulo-identidad.md) | aceptada |
| 2026-12-26 | [Límite de Aprendizaje: qué se estudia y cómo le fue](2026-12-26-modulo-aprendizaje.md) | aceptada |
| 2026-12-26 | [Límite de Notificaciones: hacer llegar un mensaje](2026-12-26-modulo-notificaciones.md) | aceptada |
| 2026-12-26 | [Límite de Administración: el trabajo interno](2026-12-26-modulo-administracion.md) | aceptada |
| 2026-12-26 | [Límite de Comunidad: lo que pasa entre personas](2026-12-26-modulo-comunidad.md) | aceptada |
| 2026-12-26 | [Borrado de la cuenta y privacidad](2026-12-26-borrado-y-privacidad.md) | aceptada |
| 2026-12-26 | [Una base y un usuario por módulo](2026-12-26-una-base-por-modulo.md) | aceptada |

## Cómo leerlas

- **Propuesta:** la elección es de la dueña del proyecto, pero falta que confirme el texto y los motivos. **Aceptada:** los confirmó, y se saca la línea "Motivos". **Reemplazada:** hay otra más nueva, con su enlace.
- La fecha es la del registro.
- Del sistema nuevo existen las [preguntas y el material en datos](../../services/contenido-inicial/README.md), el [comienzo del backend](../../services/monolito/README.md) y el [paquete de diseño](../../packages/diseno/README.md), que ya usa React y la versión elegida de TypeScript. Lo que dice "planeado" no está hecho. Java 25, Spring Boot 4.2.1 y MySQL 9.7.4.1 se probaron juntos en Docker: arrancar, conectarse y el chequeo de salud.
- Las tablas de opciones comparan alternativas que existían a esa fecha. No son el resultado de una prueba.
- Las versiones y fechas de soporte se consultaron en la fecha de cada decisión, en las páginas enlazadas.

## Cómo agregar una

1. Creá un archivo `AAAA-MM-DD-tema.md` en esta carpeta.
2. Usá las mismas partes que las demás: problema, opciones, decisión, consecuencias y cuándo revisarla. Una página o menos.
3. Dejala en `propuesta` y sumala al índice.
4. Si una decisión cambia, no la borres: escribí una nueva y marcá la vieja como reemplazada, con el enlace.

[Volver a docs](../README.md)
