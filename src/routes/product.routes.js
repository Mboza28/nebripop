const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const { showProductsProfile } = require('../controllers/product.controller');
const { createNewProduct } = require('../controllers/product.controller');
const { validateNewProduct, validateUpdateProduct, validateSearchByFilterProducts } = require('../middlewares/product.middleware');
const { authRol }= require('../middlewares/auth.middleware');
const { deleteProduct } = require('../controllers/product.controller');
const { updateProduct } = require('../controllers/product.controller')

const router = express.Router();

router.get('/me', verifyToken, showProductsProfile);

router.post('/create', authRol, verifyToken, validateNewProduct, createNewProduct);

router.delete('/:productId', verifyToken, deleteProduct);

router.update('/:productId', verifyToken, validateUpdateProduct, updateProduct)

router.get('/', validateSearchByFilterProducts)

module.exports = router;