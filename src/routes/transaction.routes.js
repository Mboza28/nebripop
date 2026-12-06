const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const router = express.Router();

const { startShopping, startSwap } = require('../controllers/transactions.controller');



router.post('/buy', verifyToken, startShopping);
router.post('/barter', verifyToken, startSwap)




module.exports = { router };