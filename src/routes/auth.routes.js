const { register, login, forgotPassword, resetPassword, logout } = require('../controllers/auth.controller');
const { verifyToken } = require('../middlewares/auth.middleware')
const express = require('express')

const router = express.Router();

// RUTAS

router.post('/login', login);

router.post('/register', register);

router.post('/logout', verifyToken, logout);

router.post('/forgot-password', forgotPassword);

router.post('/reset-password', resetPassword);

module.exports = router;