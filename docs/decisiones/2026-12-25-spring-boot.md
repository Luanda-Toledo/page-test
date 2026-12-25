# Spring Boot 4.2.1 como framework del backend

- **Estado:** propuesta
- **Fecha:** 2026-12-25
- **Quién decidió:** la dueña del proyecto
- **Tarea:** BASE-6, su código en el plan del proyecto
- **Motivos:** propuesta; falta que la dueña del proyecto los confirme

## Problema

El sitio actual usa Servlets escritos a mano. Uno de ellos, [`ServletControlador`](../../legacy/src/main/java/web/ServletControlador.java), decide qué hacer según el texto que llega en `accion`, así que cada función nueva lo agranda. Las reglas no tienen un lugar propio donde probarlas, y la versión de cada librería se elige a mano.

## Opciones

Las fechas son las del soporte gratuito que [publica Spring](https://api.spring.io/projects/spring-boot/generations).

| Opción | A favor | En contra |
|---|---|---|
| Seguir con Servlets | No hay que aprender un framework | Hay que armar a mano la configuración, la seguridad y los chequeos de salud |
| Spring Boot 4.0 | Es la rama 4 con más tiempo de uso | Su soporte termina el 2026-12-31 |
| Spring Boot 4.1 | Tiene más tiempo de uso que la 4.2 | Su soporte termina el 2027-07-31 |
| Spring Boot 4.2 | Soporte hasta el 2027-12-31, el más largo de las tres | Salió en noviembre de 2026: es la que menos tiempo de uso tiene |

## Decisión

Spring Boot 4.2.1. De las tres ramas, es la que tiene el soporte gratuito más largo, y [admite Java 25](2026-12-25-java.md). También trae [definidas las versiones de muchas librerías](https://docs.spring.io/spring-boot/appendix/dependency-versions/coordinates.html), como el conector de MySQL, en vez de tener que elegirlas una por una.

Se empieza con un monolito dividido en módulos: un solo programa, con cada tema en su lugar. Los microservicios vienen después. Esa decisión se escribirá aparte, al definir los módulos (tarea MONO-1, la primera de la etapa del monolito).

## Consecuencias

- **Se gana:** una estructura conocida, con herramientas para pruebas, seguridad y chequeos de salud.
- **Se pierde:** simpleza al principio. Spring Boot configura muchas cosas solo, y hay que aprender qué hace.
- **Hay que cambiar:** los Servlets pasan a ser controladores de Spring y las reglas van a clases propias. Está planeado; hoy [`services/`](../../services/README.md) no tiene código.
- **Hay que cuidar:** el soporte gratuito de cada rama dura alrededor de un año, así que hay que actualizar seguido.

## Cuándo revisarla

- Antes de crear el proyecto, por si hay una corrección más nueva de la rama 4.2.
- Antes del 2027-12-31, cuando termina el soporte gratuito.
