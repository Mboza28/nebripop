const express = require('express');
const { verifyToken, authRol } = require('../middlewares/auth.middleware');
const { createTicket, getTickets, getTicketById, updateTicket } = require('../controllers/support.controller');

const router = express.Router();

router.post('/tickets', verifyToken, createTicket);

router.get('/tickets', verifyToken, getTickets);

router.get('/tickets/:id', verifyToken, getTicketById);

router.put('/tickets/:id', verifyToken, authRol('administrador'), updateTicket);

module.exports = router;