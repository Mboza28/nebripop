const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const {
  startShopping,
  startSwap,
  createBarterOffer
} = require('../controllers/transactions.controller');

const router = express.Router();

//COMPRAS
router.post('/buy', verifyToken, startShopping);

//TRUEQUES
router.put('/barter', verifyToken, startSwap)

router.post('/barter/offer', verifyToken, createBarterOffer)


module.exports = router;