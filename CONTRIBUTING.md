# Cómo colaborar

Vale desde la tarea BASE-4. Los commits anteriores no se reescriben.

## Formato

Cada cambio responde a una tarea con un código, por ejemplo `BASE-4`. Los códigos los asigna la dueña del repo.

| Qué | Formato | Ejemplo |
|---|---|---|
| Rama | `tipo/CÓDIGO-tema` | `chore/BASE-4-proteger-master` |
| Commit | `tipo(CÓDIGO): qué cambia` | `chore(BASE-4): agrega la plantilla de PR` |
| Título del PR | `tipo(CÓDIGO): qué cambia` | `chore(BASE-4): agrega la plantilla de PR` |

El commit de merge lo escribe GitHub y no sigue este formato: el código queda en el título del PR.

## Tipos

- `feat`: agrega una funcionalidad.
- `fix`: corrige un error.
- `docs`: cambia solo documentación.
- `test`: agrega o corrige pruebas.
- `refactor`: reordena el código sin cambiar lo que hace.
- `ci`: cambia los controles automáticos.
- `chore`: mantenimiento y configuración.

Si el cambio rompe algo que ya funcionaba, se agrega `!` antes de los dos puntos: `tipo(CÓDIGO)!: qué cambia`.

## Recorrido de un cambio

Por ahora los cambios los hace la dueña del repo. Más adelante se va a explicar cómo aportan otras personas.

1. Creá la rama desde `master` actualizado.
2. Hacé el cambio. Un PR resuelve una sola cosa.
3. Abrí el PR hacia `master` y completá la [plantilla](.github/pull_request_template.md).
4. Esperá los [controles automáticos](docs/controles.md). Si uno queda en rojo, ahí dice qué hacer.
5. La dueña del repo lo revisa y lo mergea.

Los cambios a `master` entran por PR.

## Nunca se sube

Archivos `.env`, claves ni datos reales.
