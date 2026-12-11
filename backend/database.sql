-- Base de datos de El Rincón del Gustito (importar en phpMyAdmin)
CREATE DATABASE IF NOT EXISTS rincon_gustito CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rincon_gustito;

DROP TABLE IF EXISTS mensajes_contacto;
DROP TABLE IF EXISTS configuracion;
DROP TABLE IF EXISTS errores_cliente;
DROP TABLE IF EXISTS opiniones;
DROP TABLE IF EXISTS reservas;
DROP TABLE IF EXISTS platos;
DROP TABLE IF EXISTS promociones;
DROP TABLE IF EXISTS mesas;
DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(50) NOT NULL UNIQUE,
  clave_hash VARCHAR(255) NOT NULL,
  token VARCHAR(64) NULL
);

CREATE TABLE mesas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE,
  capacidad INT NOT NULL,
  zona VARCHAR(80) NOT NULL,
  estado VARCHAR(30) NOT NULL DEFAULT 'Disponible'
);

CREATE TABLE platos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  categoria VARCHAR(40) NOT NULL,
  precio DECIMAL(8,2) NOT NULL,
  descripcion TEXT NOT NULL,
  imagen MEDIUMTEXT NOT NULL,
  disponible TINYINT(1) NOT NULL DEFAULT 1
);

CREATE TABLE promociones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  precio DECIMAL(8,2) NOT NULL,
  descripcion TEXT NOT NULL,
  imagen MEDIUMTEXT NOT NULL
);
CREATE TABLE reservas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente VARCHAR(100) NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  correo VARCHAR(120) NOT NULL,
  fecha DATE NOT NULL,
  hora CHAR(5) NOT NULL,
  personas INT NOT NULL,
  mesa_id INT NOT NULL,
  comentarios TEXT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'Pendiente',
  pago_monto DECIMAL(8,2) NOT NULL DEFAULT 0,
  pago_metodo VARCHAR(40) NULL,
  pago_operacion VARCHAR(40) NULL,
  pago_estado VARCHAR(20) NOT NULL DEFAULT 'Por verificar',
  creada_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (mesa_id) REFERENCES mesas(id) ON DELETE CASCADE
);

CREATE TABLE opiniones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  puntuacion TINYINT NOT NULL,
  sin_ayuda TINYINT(1) NOT NULL DEFAULT 1,
  comentario TEXT NULL,
  creada_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- Mensajes del formulario de contacto
CREATE TABLE mensajes_contacto (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  correo VARCHAR(120) NOT NULL,
  mensaje TEXT NOT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- Datos del restaurante: contacto, pago y adelanto
CREATE TABLE configuracion (
  clave VARCHAR(60) PRIMARY KEY,
  valor VARCHAR(255) NOT NULL
);
-- Errores del navegador de los usuarios
CREATE TABLE errores_cliente (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mensaje VARCHAR(300) NOT NULL,
  origen VARCHAR(60) NOT NULL,
  pagina VARCHAR(200) NOT NULL,
  detalle TEXT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO configuracion (clave, valor) VALUES
 ('adelanto_por_persona', '10'),
 ('metodos_pago', 'Yape,Plin,Transferencia bancaria'),
 ('pago_titular', 'El Rincón del Gustito'),
 ('pago_numero', '999 999 999'),
 ('contacto_direccion', 'Av. Principal 123, Lima'),
 ('contacto_telefono', '999 999 999'),
 ('contacto_correo', 'contacto@rincondelgustito.com'),
 ('contacto_horario', 'Todos los días de 9:00 a 22:00');

-- Administrador: usuario admin, clave 1234
INSERT INTO usuarios (usuario, clave_hash) VALUES ('admin', '$2y$10$ot1lBoxWMZVOKK62Xaoze.XB4O4kbT6Q4AbgCK65x37Ci3jJWPEMO');

INSERT INTO mesas (nombre, capacidad, zona, estado) VALUES
 ('Mesa 01', 4, 'Salón Principal', 'Disponible'),
 ('Mesa 02', 2, 'Junto a la Ventana', 'Disponible'),
 ('Mesa 03', 4, 'Terraza', 'Disponible'),
 ('Mesa 04', 6, 'Zona VIP', 'Disponible');

INSERT INTO platos (nombre, categoria, precio, descripcion, imagen, disponible) VALUES
 ('Lomo Saltado', 'Platos de Fondo', 38, 'Carne de res al wok con tomate, cebolla, papas fritas y arroz.', '/imagen/lomo-saltado.jpg', 1),
 ('Filete de Pollo', 'Platos de Fondo', 35, 'Pechuga a la plancha con base de arroz integral y vegetales frescos.', '/imagen/filete-pollo.jpg', 1),
 ('Seco a la Norteña', 'Platos de Fondo', 45, 'Guiso tierno en reducción de culantro con frijoles y arroz.', '/imagen/seco-norte.jpg', 1),
 ('Causa Rellena de Pollo', 'Entradas', 22, 'Papa amarilla sazonada con ají amarillo y limón, rellena de pechuga y palta.', '/imagen/causa-rellena.jpg', 1),
 ('Tequeños Criollos', 'Entradas', 20, 'Crujientes deditos de masa rellenos de queso fundido con salsa guacamole.', '/imagen/tequenos-criollos.jpg', 1),
 ('Torta de Chocolate', 'Postres', 16, 'Bizcocho húmedo de puro cacao bañado en fudge casero de olla.', '/imagen/torta-chocolate.jpg', 1),
 ('Torta Tres Leches', 'Postres', 15, 'Bizcocho bañado en tres leches con canela y merengue flameado.', '/imagen/tres-leches.jpg', 1),
 ('Chicha Morada (Jarra)', 'Bebidas', 18, 'Maíz morado hervido con piña, manzana, canela, clavo y gotas de limón.', '/imagen/chicha-morada.jpg', 1),
 ('Limonada Frozen', 'Bebidas', 12, 'Zumo de limón fresco granizado al momento con toques de hierbabuena.', '/imagen/limonada.jpg', 1);

INSERT INTO promociones (nombre, precio, descripcion, imagen) VALUES
 ('Combo Familiar Lomo', 150, 'Dos platos de Lomo Saltado al precio de uno los días martes y miércoles.', '/imagen/promocion1.jpg'),
 ('Almuerzo Ejecutivo', 120, 'Entrada, plato de fondo y bebida para compartir en tu hora de almuerzo.', '/imagen/promocion2.jpg'),
 ('Festín Norteño', 150, 'Una selección de nuestros mejores platos norteños para toda la mesa.', '/imagen/promocion3.jpg');
INSERT INTO reservas (cliente, telefono, correo, fecha, hora, personas, mesa_id, comentarios, estado, pago_monto, pago_metodo, pago_operacion, pago_estado) VALUES
 ('Carlos Mendoza', '987654321', 'carlosmendoza@correo.com', CURDATE(), '13:00', 2, 2, '', 'Confirmada', 20, 'Yape', '100001', 'Verificado'),
 ('Lucía Fernández', '987654322', 'luciafernandez@correo.com', CURDATE(), '14:00', 4, 1, '', 'Confirmada', 40, 'Plin', '100002', 'Verificado'),
 ('Roberto Silva', '987654323', 'robertosilva@correo.com', DATE_ADD(CURDATE(), INTERVAL 1 DAY), '13:00', 3, 1, '', 'Confirmada', 30, 'Yape', '100003', 'Verificado'),
 ('María López', '987654324', 'marialopez@correo.com', DATE_ADD(CURDATE(), INTERVAL 1 DAY), '20:30', 4, 3, 'Cumpleaños', 'Pendiente', 40, 'Yape', '100004', 'Por verificar'),
 ('Javier Morales', '987654325', 'javiermorales@correo.com', DATE_ADD(CURDATE(), INTERVAL 2 DAY), '09:00', 3, 3, '', 'Confirmada', 30, 'Transferencia bancaria', '100005', 'Verificado'),
 ('Elena Ríos', '987654326', 'elenarios@correo.com', DATE_ADD(CURDATE(), INTERVAL 2 DAY), '14:00', 2, 2, '', 'Pendiente', 20, 'Plin', '100006', 'Por verificar'),
 ('Andrea Castro', '987654327', 'andreacastro@correo.com', DATE_ADD(CURDATE(), INTERVAL 3 DAY), '20:00', 6, 4, '', 'Confirmada', 60, 'Yape', '100007', 'Verificado'),
 ('Marcos Soto', '987654328', 'marcossoto@correo.com', DATE_ADD(CURDATE(), INTERVAL 3 DAY), '10:30', 4, 1, '', 'Confirmada', 40, 'Plin', '100008', 'Verificado'),
 ('Juan Pérez', '987654329', 'juanperez@correo.com', DATE_ADD(CURDATE(), INTERVAL 4 DAY), '20:30', 5, 4, '', 'Confirmada', 50, 'Yape', '100009', 'Verificado'),
 ('Ana Torres', '987654330', 'anatorres@correo.com', DATE_ADD(CURDATE(), INTERVAL 5 DAY), '13:00', 4, 3, '', 'Confirmada', 40, 'Plin', '100010', 'Verificado'),
 ('Pedro Vargas', '987654331', 'pedrovargas@correo.com', DATE_ADD(CURDATE(), INTERVAL 5 DAY), '20:00', 3, 1, '', 'Cancelada', 30, 'Yape', '100011', 'Verificado');