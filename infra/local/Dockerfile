# El contexto es services/monolito/: ver compose.yaml.
FROM maven:3.9.16-eclipse-temurin-25@sha256:93b8a14ea2f412782e4e842651273b4d903e35cc496284f178fbbe2d67d00976 AS build
WORKDIR /src
COPY pom.xml .
COPY src ./src
# package compila y corre las pruebas: si una falla, no hay imagen.
RUN --mount=type=cache,target=/root/.m2 mvn -B -ntp package

FROM eclipse-temurin:25.0.5.1_2-jre-noble@sha256:e1f573688f5faf6da5726c0edc3a52bfd8b160f512532ba3aa5a37a79d5c9ffb
RUN useradd --system --uid 10001 --no-create-home --shell /usr/sbin/nologin infotest
# El jar queda de root: la aplicación no puede modificarlo.
COPY --from=build /src/target/app.jar /app/app.jar
USER 10001
EXPOSE 8080
# En forma de lista, Java recibe el aviso de apagado y cierra ordenado.
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
