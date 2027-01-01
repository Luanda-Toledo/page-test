# Controles automáticos

En cada PR hacia `master`, y en cada cambio que entra a `master`, GitHub corre los controles de [`controles.yml`](../.github/workflows/controles.yml). Si uno falla, el último, **Controles**, queda en rojo. Por ahora avisa, pero no impide mergear: [falta marcarlo como obligatorio](#configuración-de-github).

El porqué de cada herramienta está en [su decisión](decisiones/2026-12-26-controles-automaticos.md).

## Qué mira cada uno

| Control | Falla si |
|---|---|
| Backend, pruebas y cobertura | No compila, una prueba falla, no corrió ninguna, la cobertura no se controló, o la cobertura baja de 80 % en líneas o en ramas |
| Diseño, pruebas y cobertura | Falla algo de `npm run comprobar`: [la lista](../packages/diseno/README.md#controles) |
| Datos iniciales | Las preguntas o los enlaces tienen un [error de forma](../services/contenido-inicial/README.md#comprobar-los-datos) |
| Análisis de código | CodeQL encuentra un problema de seguridad en Java, JavaScript, TypeScript o estos mismos controles. Por ejemplo, una consulta a la base armada pegando texto (**inyección SQL**) |
| Librerías con fallas conocidas | Una librería del backend o de un `package-lock.json` tiene una falla publicada |
| Claves expuestas | Un commit nuevo trae algo con forma de clave, aunque otro commit la haya borrado después |
| **Controles** | Alguno de los anteriores falló, se canceló o no corrió |

Corren todos siempre, sin mirar qué carpeta cambió. Un PR hacia otra rama no los corre. Si después lo cambiás a `master`, cerralo y volvelo a abrir para que corran. **Sin probar:** sale de la [documentación de GitHub](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request).

**Cobertura** es qué parte del código recorren las pruebas. Una **rama** es cada camino de un `if`. La del backend no cuenta `InfotestApplication`, que solo arranca Spring. Como hoy no hay otra clase, el control pasa **sin medir nada**: empieza a exigir con la primera clase que se agregue. El mínimo está en `cobertura.minima`, en el [`pom.xml`](../services/monolito/pom.xml).

## Qué pasa con `legacy/`

El [sitio original](../legacy/README.md) no tiene pruebas y se va a retirar.

- **Librerías:** tiene fallas conocidas. Su conector de MySQL no se puede actualizar, porque desde la versión 8.0.20 nadie puede iniciar sesión. Se muestran como advertencia en el resumen de cada corrida, y no frenan.
- **Código:** CodeQL también lo analiza. Los avisos quedan en la pestaña **Security** del repo, y no frenan.
- **Claves:** se controla igual que el resto.

## Aviso de una imagen nueva de Java

Una vez por semana, Dependabot mira si hay una imagen nueva de `eclipse-temurin` para el [`Dockerfile` del backend](../infra/local/Dockerfile). Si la hay, abre un PR que cambia la versión y la huella (`sha256`), y los controles corren como en cualquier otro. Está en [`dependabot.yml`](../.github/dependabot.yml).

- **Antes de mergearlo**, levantá el backend con [Docker](../infra/local/README.md): los controles no construyen esa imagen.
- **No propone pasar a otra versión mayor de Java**, por ejemplo de 25 a 26.
- **No mira lo demás:** la imagen de Maven, MySQL, las librerías, las acciones de GitHub ni `legacy/`.
- **Los PR salen a nombre de `dependabot[bot]`**, no de una persona.

## Configuración de GitHub

Esto no está en los archivos del repo: se cambia en **Settings**.

**Ya está:**

- Los controles de un PR de cualquier persona externa esperan la aprobación de la dueña del repo.
- Los controles tienen permiso de solo lectura, salvo que un job pida otro. No pueden crear ni aprobar un PR.
- GitHub busca claves en el repo (**Secret Protection**) y frena las que reconoce antes de que se suban (**Push protection**).
- Los avisos de Dependabot están prendidos. Sus PR de seguridad (**security updates**) están apagados, por lo que se explica en [`legacy/`](#qué-pasa-con-legacy).

**Falta**, en la regla de `master` y después de la primera corrida en verde:

- Hacer obligatorio **Controles**, con origen **GitHub Actions**. Así no sirve un resultado con el mismo nombre que mande otra aplicación.
- Comprobar que la lista de excepciones (**Bypass list**) esté vacía.

**No activar** el **Default setup** de CodeQL: choca con el análisis de código que ya corre en estos controles.

## Correrlos en tu máquina

Con Docker abierto, desde la carpeta principal del repo, en PowerShell. No hace falta instalar Java ni Maven.

**Backend.** El detalle de la cobertura queda en `services/monolito/target/site/jacoco/index.html`.

```powershell
docker run --rm -v "${PWD}/services/monolito:/src" -w /src maven:3.9.16-eclipse-temurin-25 mvn -B -ntp clean verify "-DfailIfNoTests=true" "-DskipTests=false" "-Dmaven.test.skip=false" "-Djacoco.skip=false"
```

Al final tiene que decir `Tests run` con un número mayor que el de `Skipped`, que son las salteadas, y `All coverage checks have been met`. Si falta alguna de las dos, en GitHub falla aunque diga `BUILD SUCCESS`.

**Diseño y datos.** Necesitan [Node](../packages/diseno/README.md#ver-el-catálogo), y el de diseño, también Chrome.

```powershell
npm --prefix packages/diseno ci
npm --prefix packages/diseno run comprobar
node services/contenido-inicial/comprobar.mjs
```

**Librerías.** El primer comando arma la lista de librerías del backend, el segundo la revisa y el tercero revisa las demás. Consultan internet.

```powershell
docker run --rm -v "${PWD}/services/monolito:/src" -w /src maven:3.9.16-eclipse-temurin-25 mvn -B -ntp cyclonedx:makeBom "-DincludeTestScope=true" "-DoutputFormat=json" "-DoutputName=monolito.cdx"
docker run --rm -v "${PWD}:/src:ro" -w /src ghcr.io/google/osv-scanner:v2.8.1 scan source --config .github/osv-scanner.toml -L services/monolito/target/monolito.cdx.json
docker run --rm -v "${PWD}:/src:ro" -w /src ghcr.io/google/osv-scanner:v2.8.1 scan source --config .github/osv-scanner.toml -r --x-exclude services/monolito --x-exclude legacy .
```

**Claves.** Mira los commits que todavía no están en `master`.

```powershell
git fetch origin
docker run --rm -v "${PWD}:/repo:ro" ghcr.io/gitleaks/gitleaks:v8.30.1 git /repo --log-opts="-m --text origin/master..HEAD" --ignore-gitleaks-allow --redact=100 --verbose
```

Fijate que `commits scanned` no diga 0 si tenés commits nuevos: si gitleaks no puede leerlos, igual termina diciendo que no encontró nada.

**Análisis de código.** Corre solo en GitHub.

## Qué hacer si falla

En el PR, abrí el control en rojo y leé el final del paso que falló.

- **Pruebas:** corré el control en tu máquina y arreglá el código. Si la prueba está mal, se cambia a propósito y se explica en el PR.
- **Cobertura:** agregá pruebas de lo que falta. Bajar el mínimo es una decisión, no un arreglo.
- **Análisis de código:** el aviso dice el archivo, la línea y la regla. Buscá la regla en la [ayuda de CodeQL](https://codeql.github.com/codeql-query-help/). Si es una falsa alarma, descartarla en la web no alcanza: hay que [apagar la regla](https://docs.github.com/en/code-security/reference/code-scanning/workflow-configuration-options) con `query-filters`, y eso es una decisión.
- **Librerías:** subí a la versión de la columna `FIXED VERSION`. Si todavía no hay arreglo, o no nos afecta, se puede aceptar por un tiempo en [`osv-scanner.toml`](../.github/osv-scanner.toml), con motivo y fecha de vencimiento. Puede fallar sin que hayas tocado nada: es que se publicó una falla nueva.
- **Claves:** si es de verdad, **tratala como pública. Cambiala primero donde se usa**; borrarla del código no alcanza. Si es una falsa alarma, agregá el `Fingerprint` que muestra el control en un archivo `.gitleaksignore`, en la carpeta principal, con el motivo en un comentario. Mientras ese archivo exista, el control muestra una advertencia. Un comentario `gitleaks:allow` o un `.gitleaks.toml` no lo apagan.
- **Una descarga que falló:** usá **Re-run failed jobs**.

## Qué mirar siempre a mano

- **Cambios en `.github/`, `pom.xml`, `package.json` o `.gitleaksignore`.** Un PR puede cambiar sus propios controles, y corren como quedaron en ese PR. Por ejemplo, puede bajar un mínimo o sacar un control.
- **Un control nuevo** se suma también a `needs`, en el job `controles`. Si no, puede fallar sin frenar nada.
- **Un `package.json` nuevo** tiene que venir con su `package-lock.json`. Sin él, sus librerías no se revisan y nadie avisa.

## Qué no cubren

- En un PR, CodeQL informa solo los avisos en las líneas que cambiaron. Los demás aparecen al correr en `master`.

- CodeQL y gitleaks reconocen problemas y formas conocidas. Una contraseña corta y común, escrita en el código, puede pasar.
- CodeQL no trae la forma nueva de Spring de consultar la base, `JdbcClient`. Se la enseñamos en [`jdbc-client.yml`](../.github/codeql/extensions/jdbc-client/models/jdbc-client.yml). Si se empieza a usar otra librería para consultar la base, hay que probar que la vea.
- OSV-Scanner revisa librerías, no el contenido de las imágenes de Docker.
- No hay una corrida semanal. Una falla de librería publicada hoy se ve recién en el próximo PR o cambio en `master`. Los avisos de Dependabot no lo cubren del todo: no ven las versiones que pone Spring Boot.
- La cobertura dice qué se recorrió, no si la prueba comprueba lo correcto.
- El arranque con la base de datos: se prueba con [Docker](../infra/local/README.md).

[Volver a docs](README.md)
