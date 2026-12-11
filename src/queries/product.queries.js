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

const buscarProductoPorId = async (productoId) => {
  return await Producto.findByPk(productoId)
}

const eliminarProducto = async (productoId) => {
  return await Producto.destroy({
    where: { producto_id: productoId }
  })
}

const actualizarProducto = async (productoId, productoData) => {
  return await Producto.update(productoData, {
    where: { producto_id: productoId }
  })

  return await Producto.findByPk(productoId)
}

module.exports = { buscarProductosPorUsuario, crearProducto, buscarProductoPorId, eliminarProducto, actualizarProducto }