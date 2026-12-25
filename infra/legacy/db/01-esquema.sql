-- DEDUCIDO: el repo no tenía el esquema original.
-- Sale de las consultas de datos/UsuarioDao.java, los tipos de dominio/Usuario.java
-- y el formulario de registro (registrarse.jsp).
-- Los largos son una elección. No hay UNIQUE ni NOT NULL porque el código no los pide:
-- la única obligación (campos con *) la controla el navegador.
CREATE TABLE infotest.usuarios (
    idusuarios    INT NOT NULL AUTO_INCREMENT,
    nombre        VARCHAR(255),
    apellido      VARCHAR(255),
    email         VARCHAR(255),
    telefono      VARCHAR(255),
    password      VARCHAR(255),
    nombreusuario VARCHAR(255),
    sexo          VARCHAR(255),
    edad          VARCHAR(255),
    PRIMARY KEY (idusuarios)
) DEFAULT CHARSET = utf8mb4;
