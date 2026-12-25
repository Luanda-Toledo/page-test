# El contexto es legacy/: ver compose.yaml.
FROM maven:3.9.16-eclipse-temurin-8@sha256:0f402712b7a469189cfea5ec69cdcadcb32b22aaf1ea62777ab925c3d8470175 AS build
WORKDIR /src
COPY pom.xml .
COPY src ./src
RUN --mount=type=cache,target=/root/.m2 mvn -B -ntp package

# Tomcat 9 es la última línea con javax.*; desde la 10 los paquetes son jakarta.* y este código no arranca.
FROM tomcat:9.0.125-jre8-temurin@sha256:ebb4a716ab3600c1afa809760bde35990cb557a9286d743fe9cc5f4d4fb37b04
RUN useradd --system --uid 10001 --no-create-home --shell /usr/sbin/nologin infotest \
    && mkdir -p conf/Catalina/localhost \
    && chown -R infotest logs temp work conf/Catalina
# Conexion.java no nombra el driver y espera que DriverManager lo encuentre en WEB-INF/lib.
# Tomcat inicializa DriverManager al arrancar, antes que la aplicación, y no lo ve: se apaga ese paso.
RUN sed -i 's/JreMemoryLeakPreventionListener"/& driverManagerProtection="false"/' conf/server.xml \
    && grep -q 'driverManagerProtection="false"' conf/server.xml
# Los archivos del sitio en webapps quedan de root: la aplicación no puede modificarlos.
COPY --from=build /src/target/PaginaTest-1.0 webapps/PaginaTest
USER 10001
EXPOSE 8080
