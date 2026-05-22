-- Base de datos para Tienda Naturales
CREATE DATABASE IF NOT EXISTS tienda_naturales;
USE tienda_naturales;

-- Tabla de usuarios
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    cedula VARCHAR(20) NOT NULL UNIQUE,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabla de productos
CREATE TABLE productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    precio DECIMAL(10,2) NOT NULL,
    imagen VARCHAR(255),
    categoria ENUM('normal', 'oferta') DEFAULT 'normal',
    descuento DECIMAL(5,2) DEFAULT 0,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabla de carritos (persistencia temporal de carritos)
CREATE TABLE carritos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    producto_nombre VARCHAR(100) NOT NULL,
    producto_precio DECIMAL(10,2) NOT NULL,
    fecha_agregado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabla de compras (historial)
CREATE TABLE compras (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    fecha_compra TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabla de detalles de compras
CREATE TABLE detalle_compras (
    id INT AUTO_INCREMENT PRIMARY KEY,
    compra_id INT NOT NULL,
    producto_nombre VARCHAR(100) NOT NULL,
    producto_precio DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (compra_id) REFERENCES compras(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insertar productos predeterminados
INSERT INTO productos (nombre, precio, imagen, categoria, descuento) VALUES
('Cápsulas de Jengibre', 28000.00, 'img/capsulasjengibre.png', 'normal', 0),
('Té de Manzanilla', 12000.00, 'img/temanzanilla.png', 'normal', 0),
('Extracto de Propóleo', 35000.00, 'img/extractopropoleo.png', 'normal', 0),
('Jarabe de Eucalipto y Miel', 25000.00, 'img/jarabezabel.png', 'normal', 0),
('Ungüento de Árnica', 18000.00, 'img/unguentoarnica.png', 'normal', 0),
('Aceite de Orégano', 30000.00, 'img/aceiteoregano.png', 'normal', 0),
('Vitamina C Natural', 22000.00, 'img/vitaminacnatural.png', 'normal', 0),
('Té de Manzanilla (20% off)', 9600.00, 'img/temanzanilla.png', 'oferta', 20),
('Ungüento de Árnica (15% off)', 15300.00, 'img/unguentoarnica.png', 'oferta', 15);