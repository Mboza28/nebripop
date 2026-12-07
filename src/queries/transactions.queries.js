const { Op, fn, col } = require('sequelize');
const { Transaccion } = require('../models/asociaciones');

async function createBarter(comprador_id, vendedor_id, producto_id, producto_trueque_id, tipo, estado) {

    return await Transaccion.create({
        comprador_id: comprador_id,
        vendedor_id: vendedor_id,
        producto_id: producto_id,
        producto_trueque_id: producto_trueque_id,
        tipo: "trueque",
        estado: "pendiente",
    })
}


module.exports = { createBarter };