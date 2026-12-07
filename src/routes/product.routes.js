const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const { showProductsProfile } = require('../controllers/product.controller');

const router = express.Router();

router.get('/me', verifyToken, showProductsProfile);

module.exports = router;