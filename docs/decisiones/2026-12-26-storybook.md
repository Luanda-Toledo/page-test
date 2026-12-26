# Storybook para el catálogo y un paquete propio para el diseño

- **Estado:** propuesta
- **Fecha:** 2026-12-26
- **Quién decidió:** la dueña del proyecto eligió piezas en React con Storybook, en `packages/`
- **Motivos:** falta que confirme el texto
- **Tarea:** MARCA-2, su código en el plan del proyecto

## Problema

El sitio y el panel van a usar los mismos colores, botones y opciones de respuesta. Si cada pantalla los arma por su cuenta, un arreglo hay que repetirlo, como pasa hoy con las pantallas del [sitio original](../../legacy/README.md). También hacía falta una forma de ver y probar cada pieza en todos sus estados antes de que exista el sitio.

## Opciones

| Opción | A favor | En contra |
|---|---|---|
| Una página HTML con la guía de estilo | No agrega herramientas | Es una copia: las piezas reales cambian y la guía queda vieja |
| Piezas dentro de la aplicación, sin catálogo | Lo más rápido para empezar | El panel no las puede compartir, y un estado raro solo se ve si se lo provoca |
| Piezas en React con Storybook | El catálogo muestra las piezas reales, y cada ejemplo sirve de prueba | Son más herramientas para mantener |

## Decisión

- **Las piezas viven en [`packages/diseno`](../../packages/diseno/README.md)**, con su propio `package.json`. No se publica.
- **El catálogo es [Storybook](https://storybook.js.org/docs) 11.1.0.** Su complemento de accesibilidad está configurado para que una falla que axe detecta haga fallar las pruebas. Lo que axe no mide, como el contraste de los textos deshabilitados, se mide aparte en la pantalla. El [envío de datos de uso](https://storybook.js.org/docs/configure/telemetry) está desactivado en la configuración y en los comandos del paquete.
- **Los valores salen de un solo archivo**, `valores/valores.json`. Un script genera el CSS y mide los contrastes de los pares declarados. La geometría de cada dibujo queda en su pieza.
- **Sin workspaces por ahora:** hay un solo paquete y nadie lo usa todavía.

## Consecuencias

- **Se gana:** un cambio de color o de pieza se hace una vez, y se ve en los estados que tienen un ejemplo, en claro y en oscuro.
- **Se pierde:** se suman dependencias de desarrollo que hay que actualizar. El sitio no las necesita para funcionar.
- **Hay que cuidar:** axe encuentra una parte de los problemas de accesibilidad. No reemplaza probar con teclado y con un lector de pantalla.
- **Hay que cambiar:** al crear la primera aplicación hay que conectar el paquete, por ejemplo con los [workspaces de npm](https://docs.npmjs.com/cli/v11/using-npm/workspaces).

## Cuándo revisarla

- Al crear la primera aplicación.
- Si mantener Storybook lleva más trabajo que el que ahorra.
