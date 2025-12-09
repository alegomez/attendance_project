# Proyecto: Carga de marcas desde Excel a Base de Datos

## Descripción
Aplicación web simple que permite subir un archivo Excel con marcas de trabajadores
y guardarlas en una base de datos MySQL/PostgreSQL. Backend en Node.js + Express,
librería `xlsx` para parsear Excel y `multer` para manejo de archivos.

## Estructura
- server.js           -> Backend (Express)
- package.json
- .env.example        -> Ejemplo de variables de entorno
- sql/init.sql        -> Script para crear la tabla en MySQL
- public/index.html   -> Frontend simple para subir el Excel
- uploads/            -> Carpeta donde multer guardará archivos (gitignored)
- README.md

## Instalación y uso
1. Copia el proyecto a tu máquina.
2. Renombra `.env.example` a `.env` y configura tu conexión a la base de datos.
3. Ejecuta:
   ```bash
   npm install
   npm run start
   ```
4. Abre `http://localhost:3000` y sube tu archivo Excel (formato en README).

## Formato Excel esperado
Columnas: `RUT`, `NOMBRE`, `FECHA`, `HORA`, `TIPO`
- FECHA: formato ISO `YYYY-MM-DD` o Excel date (el parser intenta convertir)
- HORA: `HH:MM` o `HH:MM:SS`

## Notas
- Después de procesar un archivo, se borra del servidor.
- Se incluyen validaciones básicas; adapta según necesidades.
