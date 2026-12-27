# Borrado de la cuenta y privacidad

- **Estado:** aceptada
- **Fecha:** 2026-12-26
- **Quién decidió:** la dueña del proyecto
- **Tarea:** MONO-20, su código en el plan del proyecto

## Problema

Una persona tiene que poder irse y que se borre su información personal. Pero la administradora necesita estadísticas, la auditoría no se puede editar y las copias de seguridad guardan todo. Había que decidir qué se borra, cuándo y qué se avisa. Nada de esto está programado.

## Opciones

En negrita, la elegida.

| Tema | Opción | A favor | En contra |
|---|---|---|---|
| Cuándo se borra | En el momento | Desaparece antes | Un error o un arrepentimiento no tienen vuelta |
| Cuándo se borra | **A los 30 días** | Se puede recuperar | Los datos quedan un mes más |
| Resultados | Se borran | No queda nada de la persona | Las estadísticas cambian cada vez que alguien se va |
| Resultados | Quedan sin ningún número | Es más difícil saber de quién eran | No se pueden relacionar entre sí |
| Resultados | **Quedan con el número de cuenta** | Las estadísticas siguen completas y se puede dar soporte | La administradora puede deducir de quién son |
| Rankings | Queda la posición, como "Cuenta eliminada" | El ranking no cambia | Con pocas personas, otra puede deducir quién era |
| Rankings | **Desaparece de todos** | Los demás no la vuelven a ver | Cambia lo que muestra un ranking ya cerrado |
| Soporte después del borrado | Guardar el email para buscarla | Es fácil de encontrar | Queda un dato personal que se prometió borrar |
| Soporte después del borrado | **Un código en el último email** | No se guarda ningún dato personal | Quien pierde ese email no puede pedir soporte sobre esa cuenta |
| Mismo email en esos 30 días | Crear otra cuenta | Se empieza de cero enseguida | La anterior ya no se recupera |
| Mismo email en esos 30 días | **No crear otra y avisar por email** | Nadie pierde su cuenta por error | Para empezar de cero hay que esperar, usar otro email o escribir a atención al cliente |
| Mensajes | Se borran siempre | Es lo más simple | Las conversaciones quedan cortadas |
| Mensajes | **Elige la persona** | Decide sobre lo que escribió | Hay dos caminos para probar |
| Visitas | No contarlas | No hace falta otro permiso | No se sabe qué páginas se usan |
| Visitas | **Contarlas con permiso** | Se sabe, y cada persona decide | El número no incluye a quien lo rechaza |
| Suspender | Dos niveles: no entrar, o solo no escribir | Es más justo con una falta chica | Son dos estados para explicar y comprobar |
| Suspender | **Un nivel: no entrar** | Es fácil de entender | Quien molesta en una conversación tampoco puede estudiar |

## Decisión

Todas las decisiones, con su porqué, están en [Módulos](../modulos.md#decisiones-tomadas). El recorrido está en [Borrar la cuenta](../modulos.md#borrar-la-cuenta-y-descargar-los-datos).

## Consecuencias

- **Se gana:** la persona puede arrepentirse, sabe qué queda y elige qué pasa con sus mensajes.
- **Se pierde:** el borrado no es inmediato. Contando las copias, tarda unos 60 días, si no queda nada pendiente.
- **La administradora puede saber de quién es un resultado.** Es consecuencia de que siga viendo el registro, para las estadísticas y para dar soporte: con pocas personas, o con el código, se puede deducir. Se avisa en la página de privacidad y en los términos (WEB-12).
- **Los demás no ven a la persona en los rankings.** Si pueden notar que alguien se fue depende de si queda un hueco, que [falta definir](../modulos.md#falta-definir).
- **Hay que cuidar:** el remitente de un email se puede falsificar. Antes de borrar una consulta a pedido, hay que comprobar que lo pide su dueña. Cómo se hace se define en ADMIN-4.
- **También hay que cuidar:** el código no permite entrar ni recuperar nada. No va a los logs, y se borra del envío al entregarse.
- **Hay que cambiar:** faltan [detalles por definir](../modulos.md#falta-definir), por ejemplo qué pasa con los textos libres y los duelos.

## Cuándo revisarla

- Antes de MONO-12, que programa el borrado.
- Antes de publicar, con alguien que sepa de leyes de datos personales.
