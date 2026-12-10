const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const {
  startShopping,
  startSwap,
  createBarterOffer,
  linkMeetingPoint,
  confirmBarterOffer,
  rejectBarterOffer
} = require('../controllers/transactions.controller');

const { validateUUID } = require('../middlewares/validate.middleware');

const router = express.Router();

//COMPRAS
router.post('/buy', verifyToken, startShopping);

//TRUEQUES
router.put('/barter', verifyToken, startSwap)


//PUNTO DE ENCUENTRO
router.put('/:id/meeting-point', verifyToken, linkMeetingPoint);

//Oferta de intercambio
router.post('/barter/offer', verifyToken, createBarterOffer)

//Confirmar intercambio
router.put('/:id/confirmBarterOffer', verifyToken, validateUUID('id'), confirmBarterOffer)

//Rechazar intercambio
router.put('/:id/rejectBarterOffer', verifyToken, validateUUID('id'), rejectBarterOffer)


module.exports = router;