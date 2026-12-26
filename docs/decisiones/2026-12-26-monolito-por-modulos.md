# Un monolito dividido en cinco módulos

- **Estado:** aceptada
- **Fecha:** 2026-12-26
- **Quién decidió:** la dueña del proyecto
- **Tarea:** MONO-1, su código en el plan del proyecto

## Problema

Ya está decidido [empezar con un monolito](2026-12-25-spring-boot.md), un solo programa, y separarlo en servicios más adelante. Falta decir en qué partes se divide y cómo se hablan. Si dos partes leen las mismas tablas, después cuesta mucho separarlas.

## Opciones

Cuántos módulos:

| Opción | A favor | En contra |
|---|---|---|
| Cuatro: Identidad, Aprendizaje, Comunidad y Notificaciones | Menos partes. Con la puerta de entrada, son cinco servicios | Las cuentas y las contraseñas quedan junto a las consultas y las notas internas |
| Cinco: se suma Administración | Separa entrar al sitio del trabajo interno | Una parte más, y quizás un servicio más. No es imprescindible: ver el [límite de Administración](2026-12-26-modulo-administracion.md) |
| Uno por función: rutas, ranking, avisos y así | Partes muy chicas | Casi todas necesitan datos de otra |

Cómo se hablan:

| Opción | A favor | En contra |
|---|---|---|
| Leer las tablas del otro | Es lo más rápido de escribir | Cambiar una tabla rompe a otro módulo |
| Solo pedidos directos | Fácil de seguir | Quien corrige un cuestionario tendría que conocer a todos los interesados |
| Pedidos y avisos | Cada forma para lo que sirve | Un aviso puede perderse o repetirse, y hay que preverlo |

## Decisión

Cinco módulos, con pedidos y avisos. La lista, el diagrama y el dueño de cada dato están en [Módulos del backend](../modulos.md).

1. Cada dato tiene un solo dueño, y cada módulo su esquema: su grupo de tablas dentro de la base.
2. Nadie lee ni une tablas ajenas. Se guarda el número de una cuenta, sin relación en la base.
3. **Pedido** si hace falta la respuesta; **aviso** si algo ya pasó.
4. Un aviso sale solo si el cambio quedó guardado. Quien lo recibe tolera repetidos.
5. Los módulos no se conocen en círculo.

## Consecuencias

- **Se gana:** cada parte se entiende y se prueba sola. Al separar un servicio cambia cómo viaja el pedido, no quién tiene el dato.
- **Se pierde:** no se puede hacer una sola consulta que cruce módulos. Un informe pide cada parte y las junta.
- **Hay que cuidar:** dentro del mismo programa es fácil saltarse el límite. Hace falta una prueba que lo impida. [Spring Modulith](https://docs.spring.io/spring-modulith/reference/verification.html) revisa que el código de un módulo use solo lo que otro ofrece, y que no haya círculos. Esa página no habla de la base, así que no alcanza para la regla 2: hace falta otro control, por definir en MONO-4. También falta elegir la herramienta y probarla con Spring Boot 4.2.1.
- **Hay que cambiar:** en la etapa 7, los avisos salen del programa. Guardarlos [junto con el cambio](https://microservices.io/patterns/data/transactional-outbox.html) evita perderlos, pero pueden llegar repetidos.

## Cuándo revisarla

- En MICRO-1, antes de separar servicios, con la memoria medida.
- Si dos módulos cambian siempre juntos.
