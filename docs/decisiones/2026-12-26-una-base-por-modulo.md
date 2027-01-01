# Una base y un usuario por módulo

- **Estado:** aceptada
- **Fecha:** 2026-12-26. Aceptada el 2026-12-27
- **Quién decidió:** la dueña del proyecto
- **Tarea:** MONO-4, su código en el plan del proyecto

## Problema

Ya está decidido que [cada módulo tiene su esquema y nadie lee tablas ajenas](2026-12-26-monolito-por-modulos.md), pero falta decir cómo se impide. En MySQL, [esquema y base son lo mismo](https://dev.mysql.com/doc/refman/9.7/en/glossary.html#glos_schema): no hay grupos de tablas dentro de una base. Hoy `infra/local` crea una sola base y un solo usuario.

## Opciones

Cómo se separan:

| Opción | A favor | En contra |
|---|---|---|
| A. Una base, con el módulo en el nombre de cada tabla | No cambia nada en infraestructura. Es lo más simple | Nada impide mezclar tablas: depende de revisar cada consulta. Al separar los servicios hay que mudar las tablas |
| B. Una base por módulo, con un solo usuario | Las tablas ya están separadas. Una sola conexión para configurar | Ese usuario puede leer todo: también depende de una revisión |
| **C. Una base y un usuario por módulo** (elegida) | La base rechaza una consulta a otro módulo. Si alguien logra meter una orden en una consulta de Aprendizaje (*inyección SQL*), por ahí no llega a las contraseñas | Una conexión y una clave más por módulo. Un cambio no puede abarcar dos módulos a la vez |

Con qué se hacen las migraciones, los archivos que crean y cambian las tablas:

| Opción | A favor | En contra |
|---|---|---|
| **Flyway** (elegida) | Se escriben en SQL, el mismo lenguaje de la base. Creó una primera versión de estas tablas en MySQL 9.7.4.1 | Avisa que [está verificado hasta MySQL 9.4](https://documentation.red-gate.com/flyway/reference/database-driver-reference/mysql) |
| Liquibase | Admite otros formatos y volver atrás un cambio | Suma un formato para aprender. Su versión 5.0 [está verificada hasta MySQL 8.4](https://docs.liquibase.com/community/integration-guide-5-0/what-support-does-liquibase-have-for-mysql). No se probó |

## Decisión

La C, con Flyway:

1. `infotest_identidad` e `infotest_aprendizaje` ahora. Las demás, cuando su módulo tenga la primera tabla.
2. El usuario de cada módulo tiene solo los permisos que usa. No puede crear ni borrar tablas.
3. Un tercer usuario corre las migraciones. Cada módulo tiene su carpeta y su propio registro de cuáles ya se aplicaron.

## Consecuencias

- **Se gana:** el control que faltaba para la regla 2 del monolito lo hace la base, no una revisión. Al separar un servicio, su base ya está aparte.
- **Se pierde:** guardar algo en dos módulos de una sola vez. Ya estaba decidido que se hablen con pedidos y avisos.
- **Hay que cuidar:** MySQL permite una clave foránea entre dos bases, y el usuario de migraciones podría crearla. Hace falta una prueba que las busque. En los permisos, el guion bajo del nombre de la base [es un comodín](https://dev.mysql.com/doc/refman/9.7/en/grant.html): hay que escribirlo `infotest\_identidad`.
- **No protege de todo:** los módulos corren en el mismo programa, que tiene las claves de los dos usuarios. Frena una consulta equivocada y una inyección SQL. No frena a quien logre ejecutar código en el servidor. Eso mejora al separar los servicios.
- **Condición para la segunda parte de MONO-4:** antes de escribir las migraciones, probar en Java que dos conexiones y dos Flyway funcionan juntos. Todavía no se probó. Si no funciona, se vuelve a esta decisión.
- **También hay que cuidar:** si una migración falla por la mitad, MySQL no deshace las tablas que ya creó. Conviene que cada una sea chica, y probarla en una base vacía.
- **Hay que cambiar:** `infra/local` tiene que crear las bases, los usuarios y sus claves, y acortar cuánto guarda MySQL su [registro de cambios](../modelo-de-datos.md#el-registro-de-cambios-de-mysql). Quien ya tenga la base local la borra y la vuelve a crear: no tiene datos.

## Cuándo revisarla

- Si configurar varias conexiones complica más de lo que protege: la B conserva las bases separadas y es un paso atrás corto.
- En MICRO-1, antes de separar servicios.
- Cuando cambie la versión de MySQL o de Flyway.
