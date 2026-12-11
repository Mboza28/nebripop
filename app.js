const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const authRoutes = require('./src/routes/auth.routes');
const userRoutes = require('./src/routes/user.routes');
const categoryRoutes = require('./src/routes/category.routes');
const productRoutes = require('./src/routes/product.routes');
const favoriteRoutes = require('./src/routes/favorite.routes');
const transactionRoutes = require('./src/routes/transaction.routes');
const chatRoutes = require('./src/routes/chat.routes');
const notificationRoutes = require('./src/routes/notification.routes');
const meetingPointRoutes = require('./src/routes/meetingPoint.routes');
const supportRoutes = require('./src/routes/support.routes');

const app = express();

app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Ruta para comprobar que la API responde
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'nebripop-api' });
});

app.get('/boloChat', (req, res) => {
  res.sendFile(process.cwd() + '/client/index.html')
})

// Routers modulares
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/meeting-points', meetingPointRoutes);
app.use('/api/support', supportRoutes);

// 404 para endpoints no definidos
app.use((req, res) => {
  res.status(404).json({
    ok: false,
    mensaje: 'Ruta no encontrada.',
  });
});

// Middleware de manejo de errores (captura lo que pase por next(error))
app.use((err, req, res, next) => {
  console.error(err);

  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      ok: false,
      mensaje: 'Ya existe un registro con un valor único duplicado.',
    });
  }

  if (
    err.name === 'SequelizeValidationError' ||
    err.name === 'SequelizeForeignKeyConstraintError'
  ) {
    return res.status(400).json({
      ok: false,
      mensaje: 'Datos inválidos o referencia inexistente en la base de datos.',
    });
  }

  return res.status(err.status || 500).json({
    ok: false,
    mensaje: err.message || 'Error interno del servidor.',
  });
});

module.exports = app;