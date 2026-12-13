const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const { showProductsProfile, createNewProduct, deleteProduct, updateProduct, searchProducts} = require('../controllers/product.controller');
const { validateNewProduct, validateUpdateProduct, validateSearchByFilterProducts } = require('../middlewares/product.middleware');
const { authRol }= require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/me', verifyToken, showProductsProfile);

router.post('/create', authRol, verifyToken, validateNewProduct, createNewProduct);

router.delete('/:productId', verifyToken, deleteProduct);

router.patch('/:productId', verifyToken, validateUpdateProduct, updateProduct, searchProducts)

router.get('/', validateSearchByFilterProducts)

module.exports = router;