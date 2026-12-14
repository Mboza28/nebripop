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
  return await Producto.create({
    titulo: productoData.titulo ?? productoData.nombreProducto,
    descripcion: productoData.descripcion ?? productoData.descripcionProducto,
    precio: productoData.precio ?? productoData.precioProducto,
    categoria_id: productoData.categoria_id ?? productoData.categoriaId,
    vendedor_id: productoData.vendedor_id ?? productoData.usuarioId
  })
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

  const atributos = Producto.getAttributes()
  const where = {}
  if(atributos.estado_publicacion){
    where.estado_publicacion = 'activo'
  } else if (atributos.estado_publi){
    where.estado_publi = 'activo'
  }
  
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