-- Script para crear la tabla en MySQL
CREATE DATABASE IF NOT EXISTS asistencia;
USE asistencia;
CREATE TABLE IF NOT EXISTS marcas_asistencia (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rut VARCHAR(50),
    nombre VARCHAR(200),
    fecha DATE,
    hora TIME,
    tipo_marca VARCHAR(50),
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
