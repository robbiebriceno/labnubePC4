require('dotenv').config();
const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
};

// Pool de conexiones para mejor rendimiento
const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Funcion para probar la conexion
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✓ Conexion a base de datos exitosa');
    connection.release();
    return true;
  } catch (error) {
    console.error('✗ Error al conectar a la base de datos:', error.message);
    return false;
  }
}

module.exports = {
  pool,
  testConnection
};
