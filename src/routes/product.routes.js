const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const { showProductsProfile } = require('../controllers/product.controller');
const { createNewProduct } = require('../controllers/product.controller');
const { validateNewProduct } = require('../middlewares/product.middleware');
const { authRol }= require('../middlewares/auth.middleware');
const { deleteProduct } = require('../controllers/product.controller');

const router = express.Router();

router.get('/me', verifyToken, showProductsProfile);

router.post('/create', authRol(['seller']), verifyToken, validateNewProduct, createNewProduct);

router.delete('/:productId', authRol(['seller']), verifyToken, deleteProduct);

module.exports = router;