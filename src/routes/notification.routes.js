const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const {
  showNotifications,
  showUnreadCount,
  markAsRead,
  markAllAsRead,
  removeNotification
} = require('../controllers/notification.controller');

const router = express.Router();

// Listado paginado y filtrable: ?page=1&limit=20&leido=false&tipo=mensaje
router.get('/', verifyToken, showNotifications);

// Contador de no leídas para el badge del frontend
router.get('/unread-count', verifyToken, showUnreadCount);

// Marcar todas como leídas
router.patch('/read-all', verifyToken, markAllAsRead);

// Marcar una notificación concreta como leída
router.patch('/:id/read', verifyToken, markAsRead);

// Eliminar una notificación
router.delete('/:id', verifyToken, removeNotification);

module.exports = router;
