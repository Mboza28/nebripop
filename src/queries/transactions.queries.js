const { Op, fn, col } = require('sequelize');
const { Transaccion } = require('../models/asociaciones');

async function selectBarter(comprador_id, vendedor_id, producto_id, producto_trueque_id, tipo, estado) {

    const newBarter = await Transaccion.create({
        comprador_id: comprador_id,
        vendedor_id: vendedor_id,
        producto_id: producto_id,
        producto_trueque_id: producto_trueque_id,
        tipo: tipo,
        estado: estado
    })
}


module.exports = { selectBarter };