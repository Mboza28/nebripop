const { Op } = require('sequelize');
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
   await Producto.update(productoData, {
    where: { producto_id: productoId }
  })

  return await Producto.findByPk(productoId)
}

const buscarProductosParaFiltrar = async (filtros) => {
  const{
    textoQueBuscaUsuario, 
    categoriaId, 
    maximoPrecio,  
    aceptaTransaccion
  } = filtros

  const where = {
  estado_publicacion: 'activo'
  };

    if (textoQueBuscaUsuario) {
      where[Op.or] = [
        { titulo: { [Op.like]: `%${textoQueBuscaUsuario}%` } },
        { descripcion: { [Op.like]: `%${textoQueBuscaUsuario}%` } }
      ];
    }

    if (categoriaId) {
      where.categoria_id = categoriaId;
    }

    if (maximoPrecio !== undefined) {
      where.precio = { [Op.lte]: maximoPrecio };
    }

    if (aceptaTransaccion !== undefined) {
      where.acepta_trueque = aceptaTransaccion;
    }

  return await Producto.findAll({
    where,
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
};

module.exports = { buscarProductosPorUsuario, crearProducto, buscarProductoPorId, eliminarProducto, actualizarProducto, buscarProductosParaFiltrar }