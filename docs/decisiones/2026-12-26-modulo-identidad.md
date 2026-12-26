# Límite de Identidad: quién es cada persona

- **Estado:** aceptada
- **Fecha:** 2026-12-26
- **Quién decidió:** la dueña del proyecto
- **Tarea:** MONO-1, su código en el plan del proyecto

## Problema

Todos los módulos necesitan saber de quién es un dato. Si las cuentas, los permisos y lo que cada persona hace están mezclados, muchos cambios tocan la parte más delicada: las contraseñas y las sesiones.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| Solo el acceso; el perfil en otro módulo | Es lo más chico y protegido | El email y el celular se verifican acá y se editan en el perfil: es fácil terminar con dos dueños |
| Acceso y perfil | Los datos personales básicos están en un lugar | Es más grande, y todos dependen de él |
| Acceso, perfil y trabajo interno | Un módulo menos | Está comparado en el [límite de Administración](2026-12-26-modulo-administracion.md) |

## Decisión

Identidad tiene el acceso y el perfil: cuentas, sesiones, códigos, roles, avatar elegido, consentimientos y celular. La lista completa está en [Módulos](../modulos.md#quién-es-dueño-de-cada-dato).

**No le toca:** qué estudió la persona, sus puntos, sus preferencias de avisos ni las notas internas sobre ella.

**No conoce a nadie.** Para mandar un código, avisa que hay uno para entregar, y Notificaciones lo envía. También coordina el [borrado de una cuenta y la descarga de datos](../modulos.md#borrar-la-cuenta-y-descargar-los-datos), porque es la dueña de la cuenta.

Un consentimiento y una preferencia son distintos. El primero es un permiso con fecha para usar un dato. La segunda dice qué avisos quiere recibir la persona.

## Consecuencias

- **Se gana:** los demás módulos guardan un número de cuenta, no un email ni un nombre.
- **Se pierde:** si Identidad falla, nadie puede registrarse ni iniciar sesión.
- **Hay que cuidar:** el aviso de un código lleva el código a la vista. No puede ir a los logs ni quedar guardado después de entregarse. Se define en MONO-7.
- **Hay que cambiar:** suspender una cuenta tiene que cortar en el momento (MONO-5). Dentro del mismo programa alcanza con preguntarle a Identidad. Entre servicios hay que resolver cómo se enteran todos, en MICRO-3 y MICRO-6.

## Cuándo revisarla

- Al definir el flujo del celular, en COMU-7.
- Al separarla como servicio, en MICRO-6.
