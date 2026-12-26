package infotest;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.health.actuate.endpoint.HealthEndpoint;
import org.springframework.boot.health.contributor.Status;
import org.springframework.boot.test.context.SpringBootTest;

// En el puerto 1 no hay ninguna base: así se prueba qué dice el chequeo cuando falta.
// El caso con base se prueba levantando Docker (ver infra/local/README.md).
@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {"DB_URL=jdbc:mysql://127.0.0.1:1/infotest", "DB_USER=nadie", "DB_PASSWORD="})
class SaludSinBaseTest {

    @Value("${local.server.port}")
    int puerto;

    @Autowired
    HealthEndpoint salud;

    @Test
    void laBaseEsParteDelChequeo() {
        assertThat(salud.healthForPath("db").getStatus()).isEqualTo(Status.DOWN);
    }

    @Test
    void sinBaseRespondeCaidoYSinDatosInternos() throws Exception {
        var pedido = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + puerto + "/actuator/health")).build();
        try (var cliente = HttpClient.newHttpClient()) {
            var respuesta = cliente.send(pedido, HttpResponse.BodyHandlers.ofString());

            assertThat(respuesta.statusCode()).isEqualTo(503);
            assertThat(respuesta.body())
                    .contains("\"status\":\"DOWN\"")
                    .doesNotContain("components", "details", "jdbc", "mysql", "Exception");
        }
    }

    @Test
    void noPublicaDatosInternosEnActuator() throws Exception {
        try (var cliente = HttpClient.newHttpClient()) {
            for (var ruta : new String[] {"env", "heapdump", "configprops", "beans"}) {
                var pedido = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + puerto + "/actuator/" + ruta)).build();
                var respuesta = cliente.send(pedido, HttpResponse.BodyHandlers.discarding());

                assertThat(respuesta.statusCode()).as("/actuator/%s", ruta).isEqualTo(404);
            }
        }
    }
}
