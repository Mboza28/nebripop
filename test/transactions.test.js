/*
 * Auditoría de las rutas /api/transactions.
 *
 * Ejecutar:  pnpm test:transactions   (o: node test/transactions.test.js)
 *
 * Los tests describen el comportamiento CORRECTO. Un FAIL significa que la ruta
 * no cumple lo esperado y el detalle indica qué se obtuvo (o si hubo timeout).
 */

const crypto = require('node:crypto');
const express = require('express');
const cookieParser = require('cookie-parser');

const {
  Audit,
  request,
  startApp,
  listenApp,
  raw,
  makeUser,
  makeCategory,
  makeProduct,
  makeTransaction,
  makePoint,
  signToken,
  cleanup
} = require('./helpers/harness');

const { verifyToken } = require('../src/middlewares/auth.middleware');
const { validateUUID } = require('../src/middlewares/validate.middleware');
const {
  confirmPurchase,
  rejectPurchase
} = require('../src/controllers/transactions.controller');

// App auxiliar: monta los dos controladores que en las rutas reales están mal
// registrados, para poder auditar su lógica sin modificar el código del repo.
function makePatchedApp() {
  const patched = express();
  patched.use(express.json());
  patched.use(cookieParser());

  patched.patch('/api/transactions/:id/confirmPurchase', verifyToken, validateUUID, confirmPurchase);
  patched.patch('/api/transactions/:id/rejectPurchase', verifyToken, validateUUID, rejectPurchase);

  patched.use((req, res) => res.status(404).json({ ok: false, mensaje: 'Ruta no encontrada.' }));

  patched.use((err, req, res, next) => {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ ok: false, mensaje: 'Valor unico duplicado.' });
    }
    if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json({ ok: false, mensaje: 'Datos invalidos o referencia inexistente.' });
    }
    return res.status(err.status || 500).json({ ok: false, mensaje: err.message || 'Error interno del servidor.' });
  });

  return patched;
}

(async () => {
  const audit = new Audit('transactions');
  const fixtures = {
    userIds: [],
    productIds: [],
    transactionIds: [],
    puntoIds: [],
    categoryIds: []
  };

  let real;
  let patched;

  try {
    real = await startApp();
    patched = await listenApp(makePatchedApp());

    // =====================================================================
    // FIXTURES
    // =====================================================================
    const categoriaId = await makeCategory('AUDIT_TX_CATEGORY');
    fixtures.categoryIds.push(categoriaId);

    const seller = await makeUser('audit_tx_seller');
    const buyer = await makeUser('audit_tx_buyer');
    const third = await makeUser('audit_tx_third');
    const lone = await makeUser('audit_tx_lone');
    const suspended = await makeUser('audit_tx_suspended', 'suspendido');
    fixtures.userIds.push(seller.id, buyer.id, third.id, lone.id, suspended.id);

    const newProduct = async (ownerId, overrides = {}) => {
      const id = await makeProduct(ownerId, categoriaId, overrides);
      fixtures.productIds.push(id);
      return id;
    };

    const newTx = async (data) => {
      const id = await makeTransaction(data);
      fixtures.transactionIds.push(id);
      return id;
    };

    const pBuyHappy = await newProduct(seller.id);
    const pBuySpoof = await newProduct(seller.id);
    const pBuyMismatch = await newProduct(seller.id);
    const pBuySold = await newProduct(seller.id, { estado_publi: 'vendido' });
    const pBuySelf = await newProduct(buyer.id, { precio: 50 });
    const pBarterTarget = await newProduct(seller.id, { precio: 80 });
    const pNoBarter = await newProduct(seller.id, { precio: 20, acepta_trueque: false });
    const pConfirmRoute = await newProduct(seller.id);
    const pConfirmSuccess = await newProduct(seller.id);
    const pConfirmInsufficient = await newProduct(seller.id);
    const pConfirmOthers = await newProduct(seller.id);
    const pReject = await newProduct(seller.id);
    const pConfirmSold = await newProduct(seller.id, { estado_publi: 'vendido' });
    const pConfirmBarter = await newProduct(seller.id);
    const pBuyerOwn = await newProduct(buyer.id, { precio: 30 });
    const pBuyerOwn2 = await newProduct(buyer.id, { precio: 35 });
    const pThird = await newProduct(third.id, { precio: 40 });

    const pto1 = await makePoint('AUDIT_PUNTO_1');
    const pto2 = await makePoint('AUDIT_PUNTO_2');
    fixtures.puntoIds.push(pto1, pto2);

    const tokenSeller = signToken(seller.id);
    const tokenBuyer = signToken(buyer.id);
    const tokenThird = signToken(third.id);
    const tokenLone = signToken(lone.id);

    const tConfirmRoute = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pConfirmRoute });
    const tRejectRoute = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pConfirmRoute });

    const tConfirmSuccess = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pConfirmSuccess });
    const tConfirmInsufficient = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pConfirmInsufficient });
    const tConfirmOthers = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pConfirmOthers });
    const tConfirmSold = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pConfirmSold });
    const tConfirmBarter = await newTx({
      comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pConfirmBarter,
      tipo: 'trueque', producto_trueque_id: pBuyerOwn2
    });

    const tRejectSuccess = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pReject });
    const tRejectSeller = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pReject });
    const tRejectThird = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pReject });
    const tRejectBarter = await newTx({
      comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pBarterTarget,
      tipo: 'trueque', producto_trueque_id: pBuyerOwn2
    });

    const tBarterConfirm = await newTx({
      comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pBarterTarget,
      tipo: 'trueque', producto_trueque_id: pBuyerOwn2
    });
    const tBarterConfirmBuyer = await newTx({
      comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pBarterTarget,
      tipo: 'trueque', producto_trueque_id: pBuyerOwn2
    });
    const tBarterConfirmThird = await newTx({
      comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pBarterTarget,
      tipo: 'trueque', producto_trueque_id: pBuyerOwn2
    });
    const tBarterConfirmPurchaseType = await newTx({
      comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pReject
    });

    const tBarterReject = await newTx({
      comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pBarterTarget,
      tipo: 'trueque', producto_trueque_id: pBuyerOwn2
    });
    const tBarterRejectBuyer = await newTx({
      comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pBarterTarget,
      tipo: 'trueque', producto_trueque_id: pBuyerOwn2
    });
    const tBarterRejectThird = await newTx({
      comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pBarterTarget,
      tipo: 'trueque', producto_trueque_id: pBuyerOwn2
    });
    const tBarterRejectPurchaseType = await newTx({
      comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pReject
    });

    const tDetails = await newTx({
      comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pBarterTarget,
      tipo: 'trueque', producto_trueque_id: pBuyerOwn2
    });
    const tNonParticipant = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pReject });

    const tInvoiceBuyer = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pReject, precio: 100 });
    const tInvoiceSeller = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pReject, precio: 100 });
    const tInvoiceThird = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pReject, precio: 100 });
    const tInvoiceSelf = await newTx({
      comprador_id: buyer.id, vendedor_id: buyer.id, producto_id: pBuySelf, precio: 50
    });

    const tMeetingBuyer = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pReject });
    const tMeetingSeller = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pReject, estado: 'aceptada' });
    const tMeetingEnCurso = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pReject, estado: 'en_curso' });
    const tMeetingCompleted = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pReject, estado: 'completada' });
    const tMeetingCancelled = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pReject, estado: 'cancelada' });
    const tMeetingNonParticipant = await newTx({ comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pReject });

    const randomUuid = crypto.randomUUID();

    // =====================================================================
    // 0. AUTENTICACIÓN
    // =====================================================================
    audit.section('Autenticación (verifyToken)');

    const protectedRoutes = [
      ['POST', '/api/transactions/buy', { comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pBuyHappy }],
      ['PUT', '/api/transactions/barter', { producto_id: pBarterTarget, producto_trueque_id: pBuyerOwn }],
      ['POST', '/api/transactions/barter/offer', { producto_id: pBarterTarget, producto_trueque_id: pBuyerOwn }],
      ['GET', '/api/transactions/viewTransactions', undefined],
      ['GET', `/api/transactions/${tDetails}/viewTransactionsDetails`, undefined],
      ['POST', `/api/transactions/${tInvoiceBuyer}/invoice`, undefined],
      ['PUT', `/api/transactions/${tMeetingBuyer}/meeting-point`, { punto_encuentro_id: pto1 }],
      ['PATCH', `/api/transactions/${tBarterConfirm}/confirmBarterOffer`, undefined],
      ['PATCH', `/api/transactions/${tBarterReject}/rejectBarterOffer`, undefined]
    ];

    for (const [method, routePath, body] of protectedRoutes) {
      await audit.check(`Sin token: ${method} ${routePath}`, () =>
        request(real.baseUrl, method, routePath, { body }), 401);
    }

    await audit.check('Token inválido', () =>
      request(real.baseUrl, 'GET', '/api/transactions/viewTransactions', { token: 'basura' }), 401);

    await audit.check('Token caducado', () =>
      request(real.baseUrl, 'GET', '/api/transactions/viewTransactions', {
        token: signToken(buyer.id, { expiresIn: -10 })
      }), 401);

    await audit.check('Token de usuario inexistente', () =>
      request(real.baseUrl, 'GET', '/api/transactions/viewTransactions', {
        token: signToken(crypto.randomUUID())
      }), 401);

    await audit.check('Token de usuario suspendido', () =>
      request(real.baseUrl, 'GET', '/api/transactions/viewTransactions', {
        token: signToken(suspended.id)
      }), 403);

    // =====================================================================
    // 1. POST /buy
    // =====================================================================
    audit.section('POST /buy (startPurchase)');

    await audit.check('Body vacío', () =>
      request(real.baseUrl, 'POST', '/api/transactions/buy', { token: tokenBuyer, body: {} }), 400);

    await audit.check('Sin producto_id', () =>
      request(real.baseUrl, 'POST', '/api/transactions/buy', {
        token: tokenBuyer, body: { comprador_id: buyer.id, vendedor_id: seller.id }
      }), 400);

    await audit.check('Producto inexistente', () =>
      request(real.baseUrl, 'POST', '/api/transactions/buy', {
        token: tokenBuyer, body: { comprador_id: buyer.id, vendedor_id: seller.id, producto_id: randomUuid }
      }), 400);

    await audit.check('Producto con ID no válido', () =>
      request(real.baseUrl, 'POST', '/api/transactions/buy', {
        token: tokenBuyer, body: { comprador_id: buyer.id, vendedor_id: seller.id, producto_id: '123' }
      }), [400, 404]);

    await audit.check('Compra válida', () =>
      request(real.baseUrl, 'POST', '/api/transactions/buy', {
        token: tokenBuyer,
        body: { comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pBuyHappy }
      }), 200, async (response) => {
      const transactionId = response.json?.compra?.transaccion_id;
      if (!transactionId) return 'no devuelve transaccion_id';
      const rows = await raw('SELECT * FROM transaccion WHERE transaccion_id = ?', [transactionId]);
      const transaction = rows[0];
      if (!transaction) return 'no se creó la transacción';
      if (transaction.comprador_id !== buyer.id) return 'comprador incorrecto';
      if (transaction.vendedor_id !== seller.id) return 'vendedor incorrecto';
      if (transaction.producto_id !== pBuyHappy) return 'producto incorrecto';
      if (String(transaction.precio_final) !== '100.00') return 'precio_final=' + transaction.precio_final;
      if (transaction.tipo !== 'compra') return 'tipo=' + transaction.tipo;
      if (transaction.estado !== 'pendiente') return 'estado=' + transaction.estado;
      return true;
    });

    await audit.check('Suplantación: token de tercero y comprador_id ajeno', () =>
      request(real.baseUrl, 'POST', '/api/transactions/buy', {
        token: tokenThird,
        body: { comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pBuySpoof }
      }), [400, 403], async (response) => {
      if (response.status === 200) {
        const transactionId = response.json?.compra?.transaccion_id;
        const rows = await raw('SELECT comprador_id FROM transaccion WHERE transaccion_id = ?', [transactionId]);
        return 'creada a nombre de otro usuario: ' + rows[0]?.comprador_id;
      }
      return true;
    });

    await audit.check('vendedor_id no coincide con el dueño del producto', () =>
      request(real.baseUrl, 'POST', '/api/transactions/buy', {
        token: tokenBuyer,
        body: { comprador_id: buyer.id, vendedor_id: third.id, producto_id: pBuyMismatch }
      }), [400, 403], async (response) => {
      if (response.status === 200) {
        const transactionId = response.json?.compra?.transaccion_id;
        const rows = await raw('SELECT vendedor_id FROM transaccion WHERE transaccion_id = ?', [transactionId]);
        return 'vendedor_id aceptado del body: ' + rows[0]?.vendedor_id;
      }
      return true;
    });

    await audit.check('Producto ya vendido', () =>
      request(real.baseUrl, 'POST', '/api/transactions/buy', {
        token: tokenBuyer,
        body: { comprador_id: buyer.id, vendedor_id: seller.id, producto_id: pBuySold }
      }), [400, 404, 409], async (response) => {
      if (response.status === 200) {
        const rows = await raw('SELECT estado_publi FROM producto WHERE producto_id = ?', [pBuySold]);
        return 'compra creada sobre producto ' + rows[0]?.estado_publi;
      }
      return true;
    });

    await audit.check('Comprarse a sí mismo', () =>
      request(real.baseUrl, 'POST', '/api/transactions/buy', {
        token: tokenBuyer,
        body: { comprador_id: buyer.id, vendedor_id: buyer.id, producto_id: pBuySelf }
      }), [400, 403], async (response) => {
      if (response.status === 200) {
        const transactionId = response.json?.compra?.transaccion_id;
        const rows = await raw('SELECT comprador_id, vendedor_id FROM transaccion WHERE transaccion_id = ?', [transactionId]);
        return 'autocompra permitida: ' + JSON.stringify(rows[0]);
      }
      return true;
    });

    // =====================================================================
    // 2. PUT /barter
    // =====================================================================
    audit.section('PUT /barter (startBarterOffer)');

    await audit.check('Endpoint implementado y responde', () =>
      request(real.baseUrl, 'PUT', '/api/transactions/barter', {
        token: tokenBuyer,
        body: { producto_id: pBarterTarget, producto_trueque_id: pBuyerOwn },
        timeoutMs: 3000
      }), [200, 201, 400, 404]);

    // =====================================================================
    // 3. POST /barter/offer
    // =====================================================================
    audit.section('POST /barter/offer (createBarterOffer)');

    await audit.check('Body vacío', () =>
      request(real.baseUrl, 'POST', '/api/transactions/barter/offer', { token: tokenBuyer, body: {} }), 400);

    await audit.check('Sin producto_trueque_id', () =>
      request(real.baseUrl, 'POST', '/api/transactions/barter/offer', {
        token: tokenBuyer, body: { producto_id: pBarterTarget }
      }), 400);

    await audit.check('Producto inexistente', () =>
      request(real.baseUrl, 'POST', '/api/transactions/barter/offer', {
        token: tokenBuyer, body: { producto_id: randomUuid, producto_trueque_id: pBuyerOwn }
      }), 404);

    await audit.check('Trueque válido', () =>
      request(real.baseUrl, 'POST', '/api/transactions/barter/offer', {
        token: tokenBuyer, body: { producto_id: pBarterTarget, producto_trueque_id: pBuyerOwn }
      }), 200, async () => {
      const rows = await raw(
        `SELECT t.*, p.vendedor_id AS duenio
           FROM transaccion t
           JOIN producto p ON p.producto_id = t.producto_id
          WHERE t.comprador_id = ? AND t.producto_id = ? AND t.producto_trueque_id = ?
          ORDER BY t.fecha DESC`,
        [buyer.id, pBarterTarget, pBuyerOwn]
      );
      if (!rows.length) return 'no se creó la transacción';
      const transaction = rows[0];
      if (transaction.tipo !== 'trueque') return 'tipo=' + transaction.tipo;
      if (transaction.estado !== 'pendiente') return 'estado=' + transaction.estado;
      if (transaction.vendedor_id !== seller.id) return 'vendedor no es el dueño del producto';
      if (transaction.duenio !== seller.id) return 'join incorrecto';
      if (transaction.precio_final === null || transaction.precio_final === undefined) return 'precio_final null';
      return true;
    });

    await audit.check('producto_trueque_id inexistente', () =>
      request(real.baseUrl, 'POST', '/api/transactions/barter/offer', {
        token: tokenBuyer, body: { producto_id: pBarterTarget, producto_trueque_id: randomUuid }
      }), [400, 404], async (response) => {
      if (response.status === 200) return 'acepta trueque con producto inexistente';
      return true;
    });

    await audit.check('Oferta sobre producto propio', () =>
      request(real.baseUrl, 'POST', '/api/transactions/barter/offer', {
        token: tokenSeller, body: { producto_id: pBarterTarget, producto_trueque_id: pNoBarter }
      }), [400, 403], async (response) => {
      if (response.status === 200) {
        const rows = await raw(
          'SELECT comprador_id, vendedor_id FROM transaccion WHERE producto_id = ? AND producto_trueque_id = ? AND comprador_id = ?',
          [pBarterTarget, pNoBarter, seller.id]
        );
        if (rows.length) return 'autotrueque creado (comprador = vendedor)';
      }
      return true;
    });

    await audit.check('Producto que no acepta trueque', () =>
      request(real.baseUrl, 'POST', '/api/transactions/barter/offer', {
        token: tokenBuyer, body: { producto_id: pNoBarter, producto_trueque_id: pBuyerOwn }
      }), [400, 409], async (response) => {
      if (response.status === 200) return 'acepta trueque con producto que no lo permite';
      return true;
    });

    await audit.check('Oferta sobre producto vendido', () =>
      request(real.baseUrl, 'POST', '/api/transactions/barter/offer', {
        token: tokenBuyer, body: { producto_id: pBuySold, producto_trueque_id: pBuyerOwn }
      }), [400, 409], async (response) => {
      if (response.status === 200) return 'acepta trueque sobre producto vendido';
      return true;
    });

    await audit.check('producto_trueque_id de otro usuario', () =>
      request(real.baseUrl, 'POST', '/api/transactions/barter/offer', {
        token: tokenBuyer, body: { producto_id: pBarterTarget, producto_trueque_id: pThird }
      }), [400, 403], async (response) => {
      if (response.status === 200) return 'ofrece un producto que no es suyo';
      return true;
    });

    // =====================================================================
    // 4. PATCH /:id/confirmBarterOffer
    // =====================================================================
    audit.section('PATCH /:id/confirmBarterOffer');

    await audit.check('UUID inválido', () =>
      request(real.baseUrl, 'PATCH', '/api/transactions/123/confirmBarterOffer', { token: tokenSeller }), 400);

    await audit.check('Transacción inexistente', () =>
      request(real.baseUrl, 'PATCH', `/api/transactions/${randomUuid}/confirmBarterOffer`, { token: tokenSeller }), 404);

    await audit.check('Comprador no puede confirmar', () =>
      request(real.baseUrl, 'PATCH', `/api/transactions/${tBarterConfirmBuyer}/confirmBarterOffer`, { token: tokenBuyer }), 403, async () => {
      const rows = await raw('SELECT estado FROM transaccion WHERE transaccion_id = ?', [tBarterConfirmBuyer]);
      return rows[0].estado === 'pendiente' ? true : 'estado cambiado a ' + rows[0].estado;
    });

    await audit.check('Tercero no puede confirmar', () =>
      request(real.baseUrl, 'PATCH', `/api/transactions/${tBarterConfirmThird}/confirmBarterOffer`, { token: tokenThird }), 403, async () => {
      const rows = await raw('SELECT estado FROM transaccion WHERE transaccion_id = ?', [tBarterConfirmThird]);
      return rows[0].estado === 'pendiente' ? true : 'estado cambiado a ' + rows[0].estado;
    });

    await audit.check('Vendedor confirma correctamente', () =>
      request(real.baseUrl, 'PATCH', `/api/transactions/${tBarterConfirm}/confirmBarterOffer`, { token: tokenSeller }), 200, async () => {
      const rows = await raw('SELECT estado FROM transaccion WHERE transaccion_id = ?', [tBarterConfirm]);
      return rows[0].estado === 'aceptada' ? true : 'estado=' + rows[0].estado;
    });

    await audit.check('Confirmar dos veces', () =>
      request(real.baseUrl, 'PATCH', `/api/transactions/${tBarterConfirm}/confirmBarterOffer`, { token: tokenSeller }), 409);

    await audit.check('Confirmar trueque sobre una compra', () =>
      request(real.baseUrl, 'PATCH', `/api/transactions/${tBarterConfirmPurchaseType}/confirmBarterOffer`, { token: tokenSeller }), [400, 409], async () => {
      const rows = await raw('SELECT estado FROM transaccion WHERE transaccion_id = ?', [tBarterConfirmPurchaseType]);
      if (rows[0].estado === 'aceptada') return 'una compra se ha marcado como trueque aceptado';
      return true;
    });

    // =====================================================================
    // 5. PATCH /:id/rejectBarterOffer
    // =====================================================================
    audit.section('PATCH /:id/rejectBarterOffer');

    await audit.check('UUID inválido', () =>
      request(real.baseUrl, 'PATCH', '/api/transactions/123/rejectBarterOffer', { token: tokenSeller }), 400);

    await audit.check('Transacción inexistente', () =>
      request(real.baseUrl, 'PATCH', `/api/transactions/${randomUuid}/rejectBarterOffer`, { token: tokenSeller }), 404);

    await audit.check('Comprador no puede rechazar', () =>
      request(real.baseUrl, 'PATCH', `/api/transactions/${tBarterRejectBuyer}/rejectBarterOffer`, { token: tokenBuyer }), 403, async () => {
      const rows = await raw('SELECT estado FROM transaccion WHERE transaccion_id = ?', [tBarterRejectBuyer]);
      return rows[0].estado === 'pendiente' ? true : 'estado cambiado a ' + rows[0].estado;
    });

    await audit.check('Tercero no puede rechazar', () =>
      request(real.baseUrl, 'PATCH', `/api/transactions/${tBarterRejectThird}/rejectBarterOffer`, { token: tokenThird }), 403);

    await audit.check('Vendedor rechaza correctamente', () =>
      request(real.baseUrl, 'PATCH', `/api/transactions/${tBarterReject}/rejectBarterOffer`, { token: tokenSeller }), 200, async () => {
      const rows = await raw('SELECT estado FROM transaccion WHERE transaccion_id = ?', [tBarterReject]);
      return rows[0].estado === 'cancelada' ? true : 'estado=' + rows[0].estado;
    });

    await audit.check('Rechazar dos veces', () =>
      request(real.baseUrl, 'PATCH', `/api/transactions/${tBarterReject}/rejectBarterOffer`, { token: tokenSeller }), 409);

    await audit.check('Rechazar trueque sobre una compra', () =>
      request(real.baseUrl, 'PATCH', `/api/transactions/${tBarterRejectPurchaseType}/rejectBarterOffer`, { token: tokenSeller }), [400, 409], async () => {
      const rows = await raw('SELECT estado FROM transaccion WHERE transaccion_id = ?', [tBarterRejectPurchaseType]);
      if (rows[0].estado === 'cancelada') return 'una compra se ha cancelado como trueque';
      return true;
    });

    // =====================================================================
    // 6. GET /viewTransactions
    // =====================================================================
    audit.section('GET /viewTransactions');

    await audit.check('Usuario sin transacciones', () =>
      request(real.baseUrl, 'GET', '/api/transactions/viewTransactions', { token: tokenLone }), 200, (response) => {
      const list = response.json?.transacciones || [];
      if (!Array.isArray(list)) return 'transacciones no es un array';
      if (list.length !== 0) return 'usuario sin transacciones ve ' + list.length;
      return true;
    });

    await audit.check('Comprador ve solo las suyas', () =>
      request(real.baseUrl, 'GET', '/api/transactions/viewTransactions', { token: tokenBuyer }), 200, (response) => {
      const list = response.json?.transacciones || [];
      if (!list.some((t) => t.transaccion_id === tConfirmRoute)) return 'no incluye una compra propia';
      if (list.some((t) => t.comprador_id !== buyer.id && t.vendedor_id !== buyer.id)) return 'incluye transacciones ajenas';
      return true;
    });

    await audit.check('Vendedor ve solo las suyas', () =>
      request(real.baseUrl, 'GET', '/api/transactions/viewTransactions', { token: tokenSeller }), 200, (response) => {
      const list = response.json?.transacciones || [];
      if (!list.some((t) => t.transaccion_id === tConfirmRoute)) return 'no incluye una venta propia';
      if (list.some((t) => t.comprador_id !== seller.id && t.vendedor_id !== seller.id)) return 'incluye transacciones ajenas';
      return true;
    });

    // =====================================================================
    // 7. GET /:id/viewTransactionsDetails
    // =====================================================================
    audit.section('GET /:id/viewTransactionsDetails');

    await audit.check('UUID inválido', () =>
      request(real.baseUrl, 'GET', '/api/transactions/123/viewTransactionsDetails', { token: tokenBuyer }), 400);

    await audit.check('Transacción inexistente', () =>
      request(real.baseUrl, 'GET', `/api/transactions/${randomUuid}/viewTransactionsDetails`, { token: tokenBuyer }), 404);

    await audit.check('No participante', () =>
      request(real.baseUrl, 'GET', `/api/transactions/${tNonParticipant}/viewTransactionsDetails`, { token: tokenThird }), 404);

    await audit.check('Comprador ve el detalle', () =>
      request(real.baseUrl, 'GET', `/api/transactions/${tDetails}/viewTransactionsDetails`, { token: tokenBuyer }), 200, (response) => {
      const transaction = response.json?.transaccion;
      if (!transaction) return 'sin transaccion';
      if (transaction.transaccion_id !== tDetails) return 'id incorrecto';
      if (!transaction.comprador?.nombre_usuario || !transaction.vendedor?.nombre_usuario) return 'sin nombres de participantes';
      if (!transaction.producto?.titulo) return 'sin producto';
      if (!transaction.productoTrueque?.titulo) return 'sin producto de trueque';
      return true;
    });

    await audit.check('Vendedor ve el detalle', () =>
      request(real.baseUrl, 'GET', `/api/transactions/${tDetails}/viewTransactionsDetails`, { token: tokenSeller }), 200, (response) => {
      return response.json?.transaccion?.transaccion_id === tDetails ? true : 'id incorrecto';
    });

    // =====================================================================
    // 8. POST /:id/invoice
    // =====================================================================
    audit.section('POST /:id/invoice');

    await audit.check('UUID inválido', () =>
      request(real.baseUrl, 'POST', '/api/transactions/123/invoice', { token: tokenBuyer }), 400);

    await audit.check('Transacción inexistente', () =>
      request(real.baseUrl, 'POST', `/api/transactions/${randomUuid}/invoice`, { token: tokenBuyer }), 404);

    await audit.check('Comprador genera factura', () =>
      request(real.baseUrl, 'POST', `/api/transactions/${tInvoiceBuyer}/invoice`, { token: tokenBuyer }), 201, async () => {
      const rows = await raw('SELECT * FROM factura WHERE transaccion_id = ?', [tInvoiceBuyer]);
      if (!rows.length) return 'no se creó la factura';
      if (String(rows[0].importe) !== '100.00') return 'importe=' + rows[0].importe;
      return true;
    });

    await audit.check('Vendedor genera factura', () =>
      request(real.baseUrl, 'POST', `/api/transactions/${tInvoiceSeller}/invoice`, { token: tokenSeller }), 201);

    await audit.check('Tercero no participante no factura', () =>
      request(real.baseUrl, 'POST', `/api/transactions/${tInvoiceThird}/invoice`, { token: tokenThird }), [400, 403]);

    await audit.check('Transacción consigo mismo', () =>
      request(real.baseUrl, 'POST', `/api/transactions/${tInvoiceSelf}/invoice`, { token: tokenBuyer }), 201, async () => {
      const rows = await raw('SELECT COUNT(*) n FROM factura WHERE transaccion_id = ?', [tInvoiceSelf]);
      return Number(rows[0].n) === 1 ? true : 'factura no creada';
    });

    await audit.check('Factura duplicada para la misma transacción', () =>
      request(real.baseUrl, 'POST', `/api/transactions/${tInvoiceSelf}/invoice`, { token: tokenBuyer }), [200, 409], async () => {
      const rows = await raw('SELECT COUNT(*) n FROM factura WHERE transaccion_id = ?', [tInvoiceSelf]);
      if (Number(rows[0].n) > 1) return 'se han creado ' + rows[0].n + ' facturas para la misma transacción';
      return true;
    });

    // =====================================================================
    // 9. PUT /:id/meeting-point
    // =====================================================================
    audit.section('PUT /:id/meeting-point');

    await audit.check('UUID de transacción inválido', () =>
      request(real.baseUrl, 'PUT', '/api/transactions/123/meeting-point', {
        token: tokenBuyer, body: { punto_encuentro_id: pto1 }
      }), 400);

    await audit.check('Sin punto_encuentro_id', () =>
      request(real.baseUrl, 'PUT', `/api/transactions/${tMeetingBuyer}/meeting-point`, {
        token: tokenBuyer, body: {}
      }), 400);

    await audit.check('UUID de punto inválido', () =>
      request(real.baseUrl, 'PUT', `/api/transactions/${tMeetingBuyer}/meeting-point`, {
        token: tokenBuyer, body: { punto_encuentro_id: '123' }
      }), 400);

    await audit.check('Transacción inexistente', () =>
      request(real.baseUrl, 'PUT', `/api/transactions/${randomUuid}/meeting-point`, {
        token: tokenBuyer, body: { punto_encuentro_id: pto1 }
      }), 404);

    await audit.check('Punto inexistente', () =>
      request(real.baseUrl, 'PUT', `/api/transactions/${tMeetingBuyer}/meeting-point`, {
        token: tokenBuyer, body: { punto_encuentro_id: randomUuid }
      }), 404);

    await audit.check('No participante', () =>
      request(real.baseUrl, 'PUT', `/api/transactions/${tMeetingNonParticipant}/meeting-point`, {
        token: tokenThird, body: { punto_encuentro_id: pto1 }
      }), 403);

    await audit.check('Transacción completada', () =>
      request(real.baseUrl, 'PUT', `/api/transactions/${tMeetingCompleted}/meeting-point`, {
        token: tokenBuyer, body: { punto_encuentro_id: pto1 }
      }), 409);

    await audit.check('Transacción cancelada', () =>
      request(real.baseUrl, 'PUT', `/api/transactions/${tMeetingCancelled}/meeting-point`, {
        token: tokenBuyer, body: { punto_encuentro_id: pto1 }
      }), 409);

    await audit.check('Comprador vincula punto', () =>
      request(real.baseUrl, 'PUT', `/api/transactions/${tMeetingBuyer}/meeting-point`, {
        token: tokenBuyer, body: { punto_encuentro_id: pto1 }
      }), 200, async (response) => {
      if (response.json?.transaction?.punto_encuentro_id !== pto1) return 'respuesta sin punto';
      if (!response.json?.transaction?.puntoEncuentro) return 'respuesta sin include puntoEncuentro';
      const rows = await raw('SELECT punto_encuentro_id FROM transaccion WHERE transaccion_id = ?', [tMeetingBuyer]);
      return rows[0].punto_encuentro_id === pto1 ? true : 'BD no actualizada';
    });

    await audit.check('Vendedor vincula punto (aceptada)', () =>
      request(real.baseUrl, 'PUT', `/api/transactions/${tMeetingSeller}/meeting-point`, {
        token: tokenSeller, body: { punto_encuentro_id: pto2 }
      }), 200, async () => {
      const rows = await raw('SELECT punto_encuentro_id FROM transaccion WHERE transaccion_id = ?', [tMeetingSeller]);
      return rows[0].punto_encuentro_id === pto2 ? true : 'BD no actualizada';
    });

    await audit.check('En curso permite vincular punto', () =>
      request(real.baseUrl, 'PUT', `/api/transactions/${tMeetingEnCurso}/meeting-point`, {
        token: tokenBuyer, body: { punto_encuentro_id: pto1 }
      }), 200);

    // =====================================================================
    // 10. ROUTING REAL: confirmPurchase / rejectPurchase
    // =====================================================================
    audit.section('Registro de rutas confirmPurchase / rejectPurchase');

    await audit.check('PATCH /:id/confirmPruchase (typo) ya no existe', () =>
      request(real.baseUrl, 'PATCH', `/api/transactions/${tConfirmRoute}/confirmPruchase`, {
        token: tokenBuyer, body: { pago: 100 }
      }), 404);

    await audit.check('PATCH /:id/confirmPurchase (nombre correcto) es accesible', () =>
      request(real.baseUrl, 'PATCH', `/api/transactions/${tConfirmRoute}/confirmPurchase`, {
        token: tokenBuyer, body: { pago: 100 }
      }), [200, 400]);

    await audit.check('PATCH /:id/rejectPurchase es accesible', () =>
      request(real.baseUrl, 'PATCH', `/api/transactions/${tRejectRoute}/rejectPurchase`, {
        token: tokenBuyer
      }), [200, 400]);

    // =====================================================================
    // 11. CONTROLADOR confirmPurchase (rutas corregidas)
    // =====================================================================
    audit.section('Lógica de confirmPurchase (con ruta corregida)');

    await audit.check('Sin token', () =>
      request(patched.baseUrl, 'PATCH', `/api/transactions/${tConfirmSuccess}/confirmPurchase`, {
        body: { pago: 100 }
      }), 401);

    await audit.check('UUID inválido', () =>
      request(patched.baseUrl, 'PATCH', '/api/transactions/123/confirmPurchase', {
        token: tokenBuyer, body: { pago: 100 }
      }), 400);

    await audit.check('Transacción inexistente', () =>
      request(patched.baseUrl, 'PATCH', `/api/transactions/${randomUuid}/confirmPurchase`, {
        token: tokenBuyer, body: { pago: 100 }
      }), 400);

    await audit.check('Importe ausente', () =>
      request(patched.baseUrl, 'PATCH', `/api/transactions/${tConfirmInsufficient}/confirmPurchase`, {
        token: tokenBuyer, body: {}
      }), 400);

    await audit.check('Importe no numérico', () =>
      request(patched.baseUrl, 'PATCH', `/api/transactions/${tConfirmInsufficient}/confirmPurchase`, {
        token: tokenBuyer, body: { pago: 'abc' }
      }), 400);

    await audit.check('Saldo insuficiente', () =>
      request(patched.baseUrl, 'PATCH', `/api/transactions/${tConfirmInsufficient}/confirmPurchase`, {
        token: tokenBuyer, body: { pago: 99 }
      }), 400);

    await audit.check('Tercero no participante no puede confirmar', () =>
      request(patched.baseUrl, 'PATCH', `/api/transactions/${tConfirmOthers}/confirmPurchase`, {
        token: tokenThird, body: { pago: 100 }
      }), [400, 403], async () => {
      const rows = await raw('SELECT estado FROM transaccion WHERE transaccion_id = ?', [tConfirmOthers]);
      if (rows[0].estado === 'completada') return 'un tercero completó una transacción ajena';
      return true;
    });

    const confirmResponse = await audit.check('Comprador confirma la compra', () =>
      request(patched.baseUrl, 'PATCH', `/api/transactions/${tConfirmSuccess}/confirmPurchase`, {
        token: tokenBuyer, body: { pago: 100 }
      }), 200, async () => {
      const transactionRows = await raw('SELECT estado FROM transaccion WHERE transaccion_id = ?', [tConfirmSuccess]);
      const productRows = await raw('SELECT estado_publi FROM producto WHERE producto_id = ?', [pConfirmSuccess]);
      if (transactionRows[0].estado !== 'completada') return 'transaccion=' + transactionRows[0].estado;
      if (productRows[0].estado_publi !== 'vendido') return 'producto=' + productRows[0].estado_publi;
      return true;
    });

    if (confirmResponse) {
      const estadoDevuelto = confirmResponse.json?.transaccion?.estado;
      audit.add(
        estadoDevuelto === 'completada',
        'La respuesta refleja el estado final de la transacción',
        'completada',
        estadoDevuelto,
        estadoDevuelto === 'completada' ? '' : 'devuelve el objeto anterior a la actualización'
      );
    }

    await audit.check('Producto ya vendido', () =>
      request(patched.baseUrl, 'PATCH', `/api/transactions/${tConfirmSold}/confirmPurchase`, {
        token: tokenBuyer, body: { pago: 100 }
      }), [400, 404, 409]);

    await audit.check('Confirmar dos veces', () =>
      request(patched.baseUrl, 'PATCH', `/api/transactions/${tConfirmSuccess}/confirmPurchase`, {
        token: tokenBuyer, body: { pago: 100 }
      }), [400, 404, 409]);

    await audit.check('Confirmar compra sobre un trueque', () =>
      request(patched.baseUrl, 'PATCH', `/api/transactions/${tConfirmBarter}/confirmPurchase`, {
        token: tokenBuyer, body: { pago: 100 }
      }), [400, 409], async () => {
      const transactionRows = await raw('SELECT estado FROM transaccion WHERE transaccion_id = ?', [tConfirmBarter]);
      const productRows = await raw('SELECT estado_publi FROM producto WHERE producto_id = ?', [pConfirmBarter]);
      if (transactionRows[0].estado === 'completada' && productRows[0].estado_publi === 'vendido') {
        return 'un trueque se ha completado como compra y el producto se ha vendido';
      }
      return true;
    });

    // =====================================================================
    // 12. CONTROLADOR rejectPurchase (rutas corregidas)
    // =====================================================================
    audit.section('Lógica de rejectPurchase (con ruta corregida)');

    await audit.check('Sin token', () =>
      request(patched.baseUrl, 'PATCH', `/api/transactions/${tRejectSuccess}/rejectPurchase`), 401);

    await audit.check('UUID inválido', () =>
      request(patched.baseUrl, 'PATCH', '/api/transactions/123/rejectPurchase', { token: tokenBuyer }), 400);

    await audit.check('Transacción inexistente', () =>
      request(patched.baseUrl, 'PATCH', `/api/transactions/${randomUuid}/rejectPurchase`, { token: tokenBuyer }), 400);

    await audit.check('Vendedor no puede rechazar', () =>
      request(patched.baseUrl, 'PATCH', `/api/transactions/${tRejectSeller}/rejectPurchase`, { token: tokenSeller }), 400);

    await audit.check('Tercero no puede rechazar', () =>
      request(patched.baseUrl, 'PATCH', `/api/transactions/${tRejectThird}/rejectPurchase`, { token: tokenThird }), 400);

    await audit.check('Comprador rechaza correctamente', () =>
      request(patched.baseUrl, 'PATCH', `/api/transactions/${tRejectSuccess}/rejectPurchase`, { token: tokenBuyer }), 200, async () => {
      const rows = await raw('SELECT estado FROM transaccion WHERE transaccion_id = ?', [tRejectSuccess]);
      return rows[0].estado === 'cancelada' ? true : 'estado=' + rows[0].estado;
    });

    await audit.check('Rechazar dos veces', () =>
      request(patched.baseUrl, 'PATCH', `/api/transactions/${tRejectSuccess}/rejectPurchase`, { token: tokenBuyer }), 400);

    await audit.check('Rechazar compra sobre un trueque', () =>
      request(patched.baseUrl, 'PATCH', `/api/transactions/${tRejectBarter}/rejectPurchase`, { token: tokenBuyer }), [400, 409], async () => {
      const rows = await raw('SELECT estado FROM transaccion WHERE transaccion_id = ?', [tRejectBarter]);
      if (rows[0].estado === 'cancelada') return 'un trueque se ha cancelado como compra';
      return true;
    });
  } catch (error) {
    audit.fatal(error);
  } finally {
    const cleanupErrors = await cleanup(fixtures);
    for (const error of cleanupErrors) {
      audit.fail('Limpieza de datos temporales', 'sin errores', 'ERROR', error);
    }
    if (patched) await patched.close();
    if (real) await real.close();
  }

  process.exit(audit.finish());
})();
