const { Op, fn, col } = require('sequelize');
const { 
  Producto, 
  ImagenProducto 
} = require('../models/asociaciones');

async function buscarProductosPorUsuario(usuarioId){
  if (!usuarioId) return [];

  return Producto.findAll({
    where: {
      vendedor_id: usuarioId
    },
    include: [
      {
        model: ImagenProducto,
        as: 'imagenes',
        attributes: ['url', 'orden'],
        separate: true,
        order: [['orden', 'ASC']]
      }
    ],
    order: [['fecha_publi', 'DESC']]
  });
}

const crearProducto = async (productoData) => {
  return await Producto.create(productoData)
}

module.exports = { buscarProductosPorUsuario, crearProducto }