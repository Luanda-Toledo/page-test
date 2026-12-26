# infra/local

Levanta en tu máquina el [backend nuevo](../../services/monolito/README.md) con su base MySQL. Por ahora la aplicación arranca, se conecta a la base y responde un chequeo de salud. No tiene tablas ni funciones. No sirve para publicarlo.

## Qué hace falta

- Docker Desktop abierto, con Docker Engine 25 y Compose 2.24 o posteriores. Se ven con `docker version` y `docker compose version`.
- El puerto 8081 libre.

No hace falta instalar Java, Maven ni MySQL.

## Levantar

Todo se corre desde `infra/local/`. La primera vez, copiá el archivo de ejemplo. En PowerShell:

```powershell
Copy-Item .env.example .env
notepad .env
```

En el archivo que se abre, inventá las dos claves, solo con letras y números. Son nuevas, para esta base: no repitas una que ya uses. Guardalo y después levantá todo con un solo comando:

```powershell
docker compose up -d --build --wait
```

La primera vez tarda más, porque baja las imágenes y las librerías. El comando también corre las pruebas: si una falla, no levanta.

## Comprobar que anda

Abrí <http://127.0.0.1:8081/actuator/health>. Tiene que decir `"status":"UP"`. Si la base no responde, dice `"status":"DOWN"`.

El chequeo no muestra nada más a propósito. Para ver el motivo de una falla:

```powershell
docker compose ps
docker compose logs app
```

## Apagar y borrar

| Para | Comando |
|---|---|
| Apagar y conservar los datos | `docker compose down` |
| Apagar y **borrar la base** | `docker compose down -v` |

Las claves quedan fijadas al crear la base. Si las cambiás en `.env`, borrala y volvé a levantar.

## Qué se eligió

- **Las imágenes con versión y `sha256`**: siempre se usa el mismo contenido.
- **MySQL 9.7.4.1.** Si le preguntás la versión a la base, contesta `9.7.4`: el `.1` es una actualización de seguridad del paquete. Se ve con `docker compose exec db mysqld --version`, que también dice `9.7.4`, y con `docker compose exec db rpm -q mysql-community-server-minimal`, que dice `9.7.4.1`.
- **La base no se publica** y la aplicación se ve solo desde esta máquina.
- **La aplicación no corre como administrador** (`root`) dentro del contenedor.
- **La base tampoco corre como `root`**: arranca como `mysql` y sin permisos de sistema. Los archivos de la base tienen que ser de `mysql`. Si copiás uno que `mysql` no puede leer ni escribir, puede no levantar, o levantar y decir `Tablespace is missing` al usar esa tabla. El motivo sale en `docker compose logs db`.

[Volver a infra](../README.md)
