const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const {
  startPurchase,
  startBarterOffer,
  createBarterOffer,
  linkMeetingPoint,
  confirmBarterOffer,
  rejectBarterOffer,
  viewTransactionsDetails,
  generateInvoice,
  viewTransactions,
  confirmPurchase,
  rejectPurchase
} = require('../controllers/transactions.controller');

const { validateUUID } = require('../middlewares/validate.middleware');

const router = express.Router();

//empezar compra
router.post('/buy', verifyToken, startPurchase); 

//emepzar oferta
router.put('/barter', verifyToken, startBarterOffer) 


//PUNTO DE ENCUENTRO
router.put('/:id/meeting-point', verifyToken, linkMeetingPoint);

//confirmar compra
router.patch('/:id/confirmPurchase', verifyToken, validateUUID, confirmPurchase)

//rechazar compra
router.patch('/:id/rejectPurchase', verifyToken, validateUUID, rejectPurchase)

//Oferta de intercambio
router.post('/barter/offer', verifyToken, createBarterOffer)

//Confirmar intercambio
router.patch('/:id/confirmBarterOffer', verifyToken, validateUUID, confirmBarterOffer)

//Rechazar intercambio
router.patch('/:id/rejectBarterOffer', verifyToken, validateUUID, rejectBarterOffer)

//Transacciones
router.get('/viewTransactions', verifyToken, viewTransactions)

//Ver detalles de la transacciones
router.get('/:id/viewTransactionsDetails', verifyToken, validateUUID, viewTransactionsDetails);

//Generar factura
router.post('/:id/invoice', verifyToken, validateUUID, generateInvoice)


module.exports = router;