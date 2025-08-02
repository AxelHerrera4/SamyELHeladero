const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Base de datos SQLite (no requiere instalación de PostgreSQL)
const dbPath = path.join(__dirname, '..', 'heladeria.db');
const db = new sqlite3.Database(dbPath);

// Inicializar tablas si no existen
db.serialize(() => {
  // Crear tabla de productos
  db.run(`
    CREATE TABLE IF NOT EXISTS productos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      descripcion TEXT,
      tipo TEXT NOT NULL,
      precio DECIMAL(10,2) NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      imagen_url TEXT,
      activo BOOLEAN DEFAULT true,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Crear tabla de ventas
  db.run(`
    CREATE TABLE IF NOT EXISTS ventas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fecha DATE NOT NULL DEFAULT (date('now')),
      total DECIMAL(10,2) NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Crear tabla de detalle de ventas
  db.run(`
    CREATE TABLE IF NOT EXISTS venta_detalles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      venta_id INTEGER REFERENCES ventas(id) ON DELETE CASCADE,
      producto_id INTEGER REFERENCES productos(id),
      cantidad INTEGER NOT NULL,
      precio_unitario DECIMAL(10,2) NOT NULL,
      subtotal DECIMAL(10,2) NOT NULL
    )
  `);

  // Crear tabla de inversiones diarias
  db.run(`
    CREATE TABLE IF NOT EXISTS inversiones_diarias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fecha DATE NOT NULL UNIQUE,
      monto DECIMAL(10,2) NOT NULL,
      descripcion TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Crear tabla de gastos
  db.run(`
    CREATE TABLE IF NOT EXISTS gastos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fecha DATE NOT NULL DEFAULT (date('now')),
      concepto TEXT NOT NULL,
      monto DECIMAL(10,2) NOT NULL,
      categoria TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log('✅ Base de datos SQLite inicializada correctamente');
});

module.exports = db;
