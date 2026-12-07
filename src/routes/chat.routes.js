const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const { 
  showChats, 
  addChat, 
  showMessages, 
  sendMessage 
} = require('../controllers/chat.controller')

const router = express.Router();

router.get('/', verifyToken, showChats);

router.post('/', verifyToken, addChat);

router.get('/:id/mensajes', verifyToken, showMessages);

router.post('/:id/mensajes', verifyToken, sendMessage);

module.exports = router;