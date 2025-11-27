require('dotenv').config();
const { pool } = require('../config/database');

async function initDatabase() {
  console.log('Inicializando base de datos...');
  
  try {
    // Crear tabla de usuarios
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        twofa_secret VARCHAR(255),
        twofa_enabled BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    
    console.log('✓ Tabla users creada correctamente');
    
    // Crear indices
    await pool.execute(`
      CREATE INDEX IF NOT EXISTS idx_username ON users(username);
    `).catch(() => {
      // El indice puede ya existir, ignorar error
    });
    
    await pool.execute(`
      CREATE INDEX IF NOT EXISTS idx_email ON users(email);
    `).catch(() => {
      // El indice puede ya existir, ignorar error
    });
    
    console.log('✓ Indices creados correctamente');
    console.log('✓ Base de datos inicializada exitosamente');
    
    process.exit(0);
  } catch (error) {
    console.error('✗ Error inicializando base de datos:', error);
    process.exit(1);
  }
}

initDatabase();
