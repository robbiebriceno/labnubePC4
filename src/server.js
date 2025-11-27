require('dotenv').config();
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const { testConnection } = require('./config/database');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Configurar motor de vistas
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Configurar sesiones
app.use(session({
  secret: process.env.SESSION_SECRET || 'tu-secreto-super-seguro',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 // 24 horas
  }
}));

// Rutas
app.use('/', authRoutes);

// Ruta de health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Iniciar servidor
async function startServer() {
  try {
    // Probar conexion a base de datos
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
      console.error('⚠ Advertencia: No se pudo conectar a la base de datos');
      console.error('⚠ Asegurate de que MySQL este corriendo y las credenciales sean correctas');
    }
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log('=================================');
      console.log(`✓ Servidor corriendo en puerto ${PORT}`);
      console.log(`✓ URL: http://localhost:${PORT}`);
      console.log('=================================');
    });
  } catch (error) {
    console.error('Error al iniciar servidor:', error);
    process.exit(1);
  }
}

startServer();
