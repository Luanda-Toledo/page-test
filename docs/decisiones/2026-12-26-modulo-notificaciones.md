# Límite de Notificaciones: hacer llegar un mensaje

- **Estado:** aceptada
- **Fecha:** 2026-12-26
- **Quién decidió:** la dueña del proyecto
- **Tarea:** MONO-1, su código en el plan del proyecto

## Problema

Los códigos para verificar el email se necesitan desde la etapa 2. Los SMS, los resúmenes y la campanita, que muestra avisos dentro del sitio, llegan en la 8. El plan prevé que esta parte nazca ya separada, como servicio, en la 7. Hay que decidir quién envía hasta entonces.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| Identidad envía los emails hasta la etapa 7, como permite el plan | Es lo más simple: hasta ahí es la única que envía, y el código no viaja en un aviso | Los envíos y sus fallas quedan junto al acceso. En la 7 hay que sacarlos de ahí |
| Cada módulo envía lo suyo, siempre | No hay una parte más | Desde la etapa 8 se repite el código, y nadie sabe todo lo que recibe una persona |
| Un servicio aparte desde la etapa 2 | No hay que separarlo después | Hay que mantener dos programas y su comunicación cuando recién se empieza |
| Un módulo desde la etapa 2, y servicio en la 7 | Empieza chico, con el límite ya puesto | Una parte más para un solo uso hasta la etapa 7 |

## Decisión

Un módulo desde la etapa 2, que al principio solo envía emails. **Cambia lo que preveía el plan:** el límite aparece antes. El motivo es que Identidad no se ocupe de envíos, y que en la 7 se mueva un módulo que ya existe. La diferencia con que envíe Identidad es chica.

En la 7 es el primero en salir como servicio: el único que le hace pedidos es Administración, y si falla, se puede seguir estudiando. La lista de sus datos está en [Módulos](../modulos.md#quién-es-dueño-de-cada-dato).

**No le toca:** crear códigos, decidir quién gana un logro ni elegir un grupo de personas. Tampoco es dueño del email ni del celular: se los pide a Identidad al enviar.

La excepción es un código: el aviso trae el destino, porque puede ser un email nuevo que todavía no se verificó.

## Consecuencias

- **Se gana:** los reintentos, las fallas y las preferencias están en un lugar.
- **Se pierde:** si no funciona, no llegan los códigos. No se puede verificar un email ni recuperar una contraseña.
- **Hay que cuidar:** un envío pendiente puede tener datos personales. Se borra al vencer y con la cuenta. Los emails de seguridad no deberían apagarse desde las preferencias.
- **Hay que cambiar:** cuando otro módulo suma un aviso que la persona tiene que ver, hay que agregarlo también acá.

## Cuándo revisarla

- Al separarlo como servicio, en MICRO-5.
- Al sumar la campanita y las preferencias, en COMU-1.
