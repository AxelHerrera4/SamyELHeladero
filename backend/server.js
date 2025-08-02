const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos (imágenes)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rutas
app.use('/api/productos', require('./routes/productos'));
app.use('/api/ventas', require('./routes/ventas'));
app.use('/api/inversiones', require('./routes/inversiones'));
app.use('/api/gastos', require('./routes/gastos'));
app.use('/api/reportes', require('./routes/reportes'));

// Ruta de prueba
app.get('/api/test', (req, res) => {
  res.json({ message: '🍦 API de Heladería funcionando correctamente!' });
});

// Manejo de errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Algo salió mal en el servidor' });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  console.log(`🍦 API disponible en http://localhost:${PORT}/api`);
});
