# monolito

El backend nuevo, como un solo programa. Usa Java 25, Spring Boot 4.2.1 y Maven.

Hoy solo arranca, se conecta a MySQL y responde un chequeo de salud en `/actuator/health`. Todavía no tiene módulos: la división [está decidida](../../docs/modulos.md), pero sin construir.

Para levantarlo con su base, seguí [infra/local](../../infra/local/README.md). Ahí ya están cargadas estas tres variables, que la aplicación necesita para arrancar:

| Variable | Qué es |
|---|---|
| `DB_URL` | La dirección de la base |
| `DB_USER` | El usuario de la base |
| `DB_PASSWORD` | Su contraseña |

Las pruebas corren al construir la imagen de Docker y en los [controles de cada PR](../../docs/controles.md), que también exigen un mínimo de cobertura. Hoy ese mínimo no mide nada: la única clase solo arranca Spring y no se cuenta. Comprueban que, sin base, el chequeo dice que está caído y no muestra datos internos, y que no se publican `env`, `heapdump`, `configprops` ni `beans` de `/actuator`.

[Volver a services](../README.md)
