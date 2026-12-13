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
  viewTransactions
} = require('../controllers/transactions.controller');

const { validateUUID } = require('../middlewares/validate.middleware');

const router = express.Router();

//COMPRAS
router.post('/buy', verifyToken, startPurchase); // Desactivada: startShopping está vacía

//TRUEQUES
router.put('/barter', verifyToken, startBarterOffer) // Desactivada: startSwap está vacía


//PUNTO DE ENCUENTRO
router.put('/:id/meeting-point', verifyToken, linkMeetingPoint);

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