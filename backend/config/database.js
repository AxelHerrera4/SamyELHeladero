const { Pool } = require('pg');
require('dotenv').config();

// Configuración por defecto si no hay variables de entorno
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'heladeria_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres', // Cambia esto por tu contraseña
});

// Evento para manejar errores de conexión
pool.on('error', (err, client) => {
  console.error('❌ Error inesperado en el cliente de la base de datos:', err);
});

// Función para probar la conexión
const testConnection = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ Conexión a PostgreSQL exitosa');
    client.release();
  } catch (err) {
    console.error('❌ Error conectando a PostgreSQL:', err.message);
    console.log('📝 Verifica tu configuración en el archivo .env');
  }
};

// Probar conexión al iniciar
testConnection();

module.exports = pool;
