const { Op, fn, col } = require('sequelize');
const { Transaccion, PuntoEncuentro, Usuario, Producto, Factura } = require('../models/asociaciones');

async function createBarter(comprador_id, vendedor_id, producto_id, producto_trueque_id) {

  return await Transaccion.create({
    comprador_id: comprador_id,
    vendedor_id: vendedor_id,
    producto_id: producto_id,
    producto_trueque_id: producto_trueque_id,
    tipo: "trueque",
    estado: "pendiente",
    precio_final: 0
  })
}

async function createPurchase(comprador_id, vendedor_id, producto) {
  return await Transaccion.create({
    comprador_id: comprador_id,
    vendedor_id: vendedor_id,
    producto_id: producto.producto_id,
    precio_final: producto.precio,
    tipo: "compra",
    estado: "pendiente"
  })
}

async function createInvoice(transaccion_id, importe) {
  return await Factura.create({
    transaccion_id: transaccion_id,
    importe: importe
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

async function verTransacciones(usuario_id) {
  return await Transaccion.findAll({
    where: {
      [Op.or]: [
        { comprador_id: usuario_id },
        { vendedor_id: usuario_id }
      ]
    }
  })
}


async function verDetallesTransaccion(transaccion_id, usuario_id) {
  return await Transaccion.findOne({
    where: {
      transaccion_id: transaccion_id,
      [Op.or]: [{ comprador_id: usuario_id }, { vendedor_id: usuario_id }]
    },
    attributes: ['fecha', 'estado', 'transaccion_id', 'tipo', 'precio_final', 'comprador_id', 'vendedor_id'],
    include: [
      { model: Usuario, as: "comprador", attributes: ['nombre_usuario'] },
      { model: Usuario, as: "vendedor", attributes: ['nombre_usuario'] },
      { model: Producto, as: "producto", attributes: ['titulo'] },
      { model: Producto, as: "productoTrueque", attributes: ['titulo'] }
    ]
  });
}

module.exports = { createBarter, buscarTransaccionPorId, asignarPuntoEncuentroATransaccion, verTransacciones, verDetallesTransaccion, createInvoice, createPurchase };