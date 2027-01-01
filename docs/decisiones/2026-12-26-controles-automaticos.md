# Controles automáticos en cada PR, con GitHub Actions

- **Estado:** aceptada
- **Fecha:** 2026-12-26
- **Quién decidió:** la dueña del proyecto pidió que pruebas, cobertura, análisis de código, librerías y claves frenen el PR
- **Tarea:** MONO-3, su código en el plan del proyecto

## Problema

Hasta ahora cada control se corría a mano. Si alguien se olvidaba, un error podía llegar a `master`. Había que elegir herramientas gratis para un repo público, sin cuentas ni claves nuevas, y decidir qué frena un PR.

## Opciones

| Para | Elegida | Alternativa y por qué no |
|---|---|---|
| Correr los controles | GitHub Actions | Un servicio externo: pide otra cuenta |
| Cobertura del backend | [JaCoCo](https://www.jacoco.org/jacoco/), dentro de Maven | Un servicio que muestre el porcentaje: pide otra cuenta |
| Análisis de código | [CodeQL](https://codeql.github.com/docs/), de GitHub, con sus reglas de seguridad extendidas | SonarQube Cloud: pide otra cuenta |
| Librerías | [OSV-Scanner](https://google.github.io/osv-scanner/), con la lista completa que arma Maven | La revisión de dependencias de GitHub: por defecto, para Maven lee solo el `pom.xml`, donde no están las versiones que pone Spring Boot |
| Claves | [gitleaks](https://github.com/gitleaks/gitleaks), sobre los commits nuevos | El [freno de GitHub al subir](https://docs.github.com/en/code-security/concepts/secret-security/push-protection): está activado como complemento, pero no es un control del PR |

## Decisión

- **Un solo control obligatorio**, `Controles`, que exige que todos los demás hayan pasado. Los controles se pueden cambiar sin tocar la configuración de GitHub.
- **Corren todos siempre.** Correr solo los de la carpeta que cambió ahorra minutos, que en un repo público son gratis, y suma casos en los que un control no corre y nadie se entera.
- **Cobertura mínima de 80 %** en líneas y en ramas. Si baja, frena. No cuenta la clase que arranca Spring, porque daría un porcentaje sin sentido.
- **Cualquier aviso del análisis de código frena.** Eso incluye una consulta a la base armada pegando texto. En la prueba, las reglas por defecto de CodeQL vieron una de cuatro. Con las extendidas y una regla propia para `JdbcClient`, de Spring, se vieron las cuatro. A cambio, puede haber más falsas alarmas.
- **Cualquier falla conocida de una librería frena**, sin importar la gravedad. Una excepción se escribe con motivo y vencimiento.
- **`legacy/` avisa y no frena** en librerías y código. Frenar por algo que no se puede arreglar dejaría todo en rojo hasta retirarlo. Una clave expuesta sí frena, también ahí.
- **Dependabot abre PR solo para la imagen de Java del backend**, una vez por semana y sin cambiar de versión mayor. Para lo demás no está activado: en `legacy/` podría proponer actualizar el conector, y con eso nadie podría iniciar sesión.
- **Versiones fijas:** las acciones por su commit, las imágenes por su `sha256` y Node por su número. **Chrome no:** se usa el que trae la máquina de GitHub, y una versión nueva puede cambiar el resultado de las pruebas de diseño.

## Consecuencias

- **Se gana:** un error de los que estos controles detectan se ve antes de mergear.
- **Se pierde:** un PR puede quedar en rojo por una falla publicada ese día, sin relación con el cambio.
- **Hay que cuidar:** salvo por la imagen de Java, nadie avisa que las versiones fijas quedaron viejas. Hay que revisarlas cada tanto.
- **Hay que cambiar:** al crear el primer módulo con permisos o datos sensibles, sumar una regla de 90 % para su paquete. No se agregó ahora porque una regla sobre un paquete que no existe pasa siempre.

## Cuándo revisarla

- Al retirar `legacy/`: se quitan sus excepciones.
- Al crear la primera aplicación en `apps/` o un servicio nuevo: necesitan su control. Un servicio en Java, también su lista de librerías.
- Si los controles tardan tanto que molestan.
