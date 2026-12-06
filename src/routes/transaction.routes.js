const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const router = express.Router();

const { startShopping, startSwap, selectProductToBarter } = require('../controllers/transactions.controller');


//COMPRAS
router.post('/buy', verifyToken, startShopping);

//TRUEQUES
router.put('/barter', verifyToken, startSwap)
router.post('selectProductToBarter', verifyToken, selectProductToBarter)




module.exports = { router };