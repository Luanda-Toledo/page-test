package datos;

import java.sql.*;
import javax.sql.DataSource;
import org.apache.commons.dbcp2.BasicDataSource;

public class Conexion {

    private static final String VAR_URL = "DB_URL";
    private static final String VAR_USER = "DB_USER";
    private static final String VAR_PASSWORD = "DB_PASSWORD";

    private static BasicDataSource dataSource;

    public static DataSource getDataSource() {
        if (dataSource == null) {
            String url = leerVariable(VAR_URL);
            String usuario = leerVariable(VAR_USER);
            String password = leerVariable(VAR_PASSWORD);
            dataSource = new BasicDataSource();
            dataSource.setUrl(url);
            dataSource.setUsername(usuario);
            dataSource.setPassword(password);
            dataSource.setInitialSize(50);
        }
        return dataSource;
    }

    private static String leerVariable(String nombre) {
        String valor = System.getenv(nombre);
        if (valor == null || valor.trim().isEmpty()) {
            String mensaje = "Falta la variable de entorno " + nombre;
            System.out.println(mensaje);
            throw new IllegalStateException(mensaje);
        }
        return valor;
    }

    public static Connection getConnection() throws SQLException {
        return getDataSource().getConnection();
    }

    public static void close(ResultSet rs) {
        try {
            rs.close();
        } catch (SQLException ex) {
            ex.printStackTrace(System.out);
        }
    }

    public static void close(PreparedStatement stmt) {
        try {
            stmt.close();
        } catch (SQLException ex) {
            ex.printStackTrace(System.out);
        }
    }

    public static void close(Connection conn) {
        try {
            conn.close();
        } catch (SQLException ex) {
            ex.printStackTrace(System.out);
        }
    }
}
