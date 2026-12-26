# infra/legacy

Levanta el [sitio original](../../legacy/README.md) en tu máquina, con una base nueva, para verlo como estaba. No sirve para publicarlo.

## Antes de empezar

- Docker Desktop abierto, con Docker Engine 25 y Compose 2.24 o posteriores. Se ven con `docker version` y `docker compose version`.
- El puerto 8080 libre.

## Levantar

Todo se corre desde `infra/legacy/`. La primera vez, copiá el archivo de ejemplo. En PowerShell:

```powershell
Copy-Item .env.example .env
notepad .env
```

En el archivo que se abre, inventá las dos claves, solo con letras y números. Son nuevas, para esta base: no las busques en ningún lado ni repitas una que ya uses. Guardalo y después:

```powershell
docker compose up -d --build --wait
```

Abrí <http://127.0.0.1:8080/PaginaTest/> y registrate con datos inventados: la base arranca vacía.

## Apagar y borrar

| Para | Comando |
|---|---|
| Apagar y conservar los datos | `docker compose down` |
| Apagar y **borrar la base** | `docker compose down -v` |
| Destrabar el sitio | `docker compose restart app` |

Las claves quedan fijadas al crear la base. Si las cambiás en `.env`, borrala y volvé a levantar.

## Qué se eligió

- **MySQL 8.4**, versión con soporte. Anda con el conector 8.0.18 del sitio.
- **Tomcat 9 con Java 8**: desde Tomcat 10 cambian los paquetes `javax` y este código no arranca. Lleva un ajuste, explicado en el [`Dockerfile`](Dockerfile), para que encuentre el driver de MySQL.
- **Esquema deducido** del código: el original no estaba. El detalle está en [`db/01-esquema.sql`](db/01-esquema.sql).
- La base no se publica y el sitio se ve solo desde esta máquina.

## Fallas del sitio original

Se anotan y no se corrigen acá.

**Cuentas**

- **Se traba en el cuarto intento de inicio de sesión**, con clave buena o mala. Cada intento pierde 2 de las 8 conexiones (`Consultas.autenticacion`). Después tampoco carga el inicio; los cuestionarios sí. Docker lo sigue mostrando `healthy`.
- **No uses una clave ni datos tuyos.** Las claves se guardan sin cifrar, y cada carga del inicio escribe en los logs la lista completa de usuarios: nombre, email, teléfono, clave y el resto.
- La clave se acepta en mayúsculas o minúsculas indistintamente. Depende de cómo compara texto la base, y acá quedó el valor por defecto de MySQL.
- Se puede repetir el nombre de usuario.
- El nombre de usuario se muestra sin escapar: si tiene HTML, la página lo interpreta.
- El menú de usuario sin iniciar sesión da error 500. Preguntas y respuestas se ve sin iniciar sesión.
- Con la clave mala vuelve al inicio sin avisar.
- Si no se puede conectar a la base, el inicio da error 500 con un `NullPointerException` que tapa la causa.

**Cuestionarios**

Cada pregunta guarda sus puntos en una variable (`p1`, `p2`...) y la nota es la suma de todas.

- **Java, pregunta 4:** si elegís la opción d, que es la correcta, la nota da `NaN` ("no es un número"). El código guarda el punto en `p5` en vez de `p4`: `p4` queda sin valor y la suma no se puede hacer.
- **Programación, pregunta 4:** pasa lo mismo con la opción d, que es incorrecta.
- **Programación, pregunta 2:** la opción a, que es incorrecta, cuenta como acierto pero suma 0 puntos, así que los aciertos y la nota no coinciden.
- **Internet, preguntas 29 y 30:** el navegador las toma como una sola porque comparten el nombre `pregunta29`. Al responder una se desmarca la otra, y no se puede llegar al 100 %.
- **Respuestas equivocadas:** el sitio da por correctas algunas que no lo son. Están en [qué se corrigió](../../services/contenido-inicial/README.md#qué-se-corrigió).

**Aspecto**

- Estilos, imágenes e íconos vienen de otros sitios: sin internet se ve mal. La imagen de la tarjeta de HTML en el inicio ya no existe.

[Volver a infra](../README.md)
