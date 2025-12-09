require('dotenv').config();
const express = require('express');
const multer = require('multer');
const XLSX = require('xlsx');
const mysql = require('mysql2/promise');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Archivos estáticos (frontend)
app.use(express.static('public'));

// Carpeta uploads
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random()*1e9);
    cb(null, unique + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Pool DB (MySQL)
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'asistencia',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Endpoint para subir Excel
app.post('/api/subir-excel', upload.single('archivo'), async (req, res) => {
  if (!req.file) return res.status(400).json({ ok:false, error: 'No se subió archivo' });

  const filePath = req.file.path;
  try {
    const workbook = XLSX.readFile(filePath, { cellDates: true });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: null });

    let inserted = 0;
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const sql = `INSERT INTO marcas_asistencia (rut, nombre, fecha, hora, tipo_marca)
                   VALUES (?, ?, ?, ?, ?)`;

      for (const row of rows) {
        // Normalizar nombres de columnas en mayusculas sin espacios
        const get = (keys) => {
          for (const k of keys) {
            if (row[k] !== undefined) return row[k];
          }
          return null;
        };

        const rut = get(['RUT','Rut','rut']);
        const nombre = get(['NOMBRE','Nombre','nombre','NOMBRE_COMPLETO']);
        let fecha = get(['FECHA','Fecha','fecha']);
        let hora = get(['HORA','Hora','hora']);
        const tipo = get(['TIPO','Tipo','tipo','TIPO_MARCA']);

        // Si Excel viene con fecha como Date object, convertir a yyyy-mm-dd
        if (fecha && (fecha instanceof Date)) {
          fecha = fecha.toISOString().split('T')[0];
        } else if (typeof fecha === 'string') {
          // intentar normalizar formato yyyy-mm-dd
          fecha = fecha.trim();
        }

        // Normalizar hora (si viene como número de Excel, XLSX puede devolver Date)
        if (hora && (hora instanceof Date)) {
          hora = hora.toTimeString().split(' ')[0];
        } else if (typeof hora === 'string') {
          hora = hora.trim();
        }

        await conn.query(sql, [rut, nombre, fecha, hora, tipo]);
        inserted++;
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    // borrar archivo subido
    fs.unlinkSync(filePath);

    return res.json({ ok:true, message:'Archivo procesado', registros: inserted });

  } catch (err) {
    // intentar borrar archivo si existe
    try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch(e){}
    return res.status(500).json({ ok:false, error: err.message });
  }
});

app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
