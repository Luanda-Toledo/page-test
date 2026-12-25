-- La imagen de MySQL le da al usuario todos los permisos sobre la base.
-- El sitio solo lista y registra: UsuarioDao tiene actualizar y eliminar, pero nadie los llama.
REVOKE ALL PRIVILEGES ON infotest.* FROM 'infotest'@'%';
GRANT SELECT, INSERT ON infotest.usuarios TO 'infotest'@'%';
