const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const { showProductsProfile } = require('../controllers/product.controller');

const router = express.Router();

router.get('/perfil/productos', verifyToken, showProductsProfile);