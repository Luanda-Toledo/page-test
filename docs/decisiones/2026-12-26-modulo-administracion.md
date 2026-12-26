# Límite de Administración: el trabajo interno

- **Estado:** aceptada
- **Fecha:** 2026-12-26
- **Quién decidió:** la dueña del proyecto
- **Tarea:** MONO-1, su código en el plan del proyecto

## Problema

El panel va a tener etiquetas, notas internas, consultas recibidas y un registro de quién cambió qué. El plan llama CRM a la parte que sigue la relación con cada persona, y la ponía dentro de Identidad. Había que decidir si se quedaba ahí.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| Dentro de Identidad, que también arma la ficha con la actividad | Un módulo menos, y todo sale de un lugar | Identidad tiene que conocer a Aprendizaje, que ya la conoce a ella: un círculo |
| Dentro de Identidad, y el panel junta la actividad | Un módulo menos y sin círculo: el panel le pide a cada módulo su parte | Identidad suma temas que no hacen falta para entrar. Los informes, que cruzan módulos, necesitan otro lugar donde armarse |
| Un módulo propio | Identidad solo cambia por temas de cuentas. Las fichas y los informes tienen dónde armarse | Una parte más. En la etapa 7 puede ser un programa más, con su memoria |
| Repartido: cada módulo, su parte del panel | No hay una parte más | Las consultas y las notas no son de ninguno, y la auditoría queda en varios lugares |

## Decisión

Un módulo propio, desde la etapa 5. La segunda opción también funciona; se eligió esta por tres motivos:

- Las etiquetas, las consultas y la auditoría cambian por el trabajo del panel, no por cómo se entra al sitio.
- Una consulta puede venir de alguien sin cuenta.
- Es más fácil juntar después dos partes separadas que separar tablas mezcladas.

Tiene etiquetas, notas internas, consultas, avisos a grupos y auditoría. La lista completa está en [Módulos](../modulos.md#quién-es-dueño-de-cada-dato).

**No le toca:** guardar preguntas, cuentas ni resultados. Editar una pregunta desde el panel es un pedido a Aprendizaje, que comprueba el permiso y hace el cambio.

Conoce a todos y nadie lo conoce. Para la auditoría, cada módulo avisa qué cambió la administradora.

## Consecuencias

- **Se gana:** el código del panel y de las consultas queda separado del que maneja el acceso.
- **Se pierde:** para mostrar la ficha de una persona hay que pedirles datos a varios módulos.
- **Hay que cuidar:** un cambio sin su registro de auditoría es una falla. Cómo se garantiza se define en ADMIN-8.
- **Hay que cambiar:** el plan pide que cinco servicios entren en 16 GB de memoria, contando la puerta de entrada. Con este módulo aparte serían seis. Otra salida es que en la etapa 7 vaya en el mismo programa que Identidad, con su esquema separado. Siguen siendo cinco, pero si ese programa cae, caen los dos. Se elige en MICRO-1, midiendo.

## Cuándo revisarla

- Antes de empezar la etapa 5. Hasta ahí no hay nada construido de este módulo, así que se puede cambiar sin costo.
- En MICRO-1, con la memoria medida.
- Si hay más de una administradora.
