const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const { showChats } = require('../controllers/chat.controller')

router.get('/chats', verifyToken, showChats);