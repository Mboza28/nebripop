const { Op, fn, col } = require('sequelize');
const { Transaccion, PuntoEncuentro } = require('../models/asociaciones');

async function createBarter(comprador_id, vendedor_id, producto_id, producto_trueque_id) {

    return await Transaccion.create({
        comprador_id: comprador_id,
        vendedor_id: vendedor_id,
        producto_id: producto_id,
        producto_trueque_id: producto_trueque_id,
        tipo: "trueque",
        estado: "pendiente",
    })
}

async function buscarTransaccionPorId(transaccionId) {
  return Transaccion.findByPk(transaccionId);
}

async function asignarPuntoEncuentroATransaccion(transaccionId, puntoEncuentroId) {
  await Transaccion.update(
    { punto_encuentro_id: puntoEncuentroId },
    { where: { transaccion_id: transaccionId } }
  );

  return Transaccion.findByPk(transaccionId, {
    include: [{ model: PuntoEncuentro, as: 'puntoEncuentro' }]
  });
}

module.exports = { createBarter, buscarTransaccionPorId, asignarPuntoEncuentroATransaccion };