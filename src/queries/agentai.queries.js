const {Producto} = require('../models/asociaciones')

const obtenerProductosActivosParaAgenteDeIA = async(limiteObtencion = 50) => {
    return await Producto.findAll({
        where: {
            estado_publicacion: 'activo'
        },
        attributes: [
            'producto_id',
            'titulo',
            'descripcion',
            'precio',
            'acepta_trueque'
        ],
        order: [['fecha_publicacion', DESC]],
        limite: limite,
        raw: true
    })
}

module.exports = {
    obtenerProductosActivosParaAgenteDeIA
}