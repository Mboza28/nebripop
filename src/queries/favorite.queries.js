const {
  Favorito, 
  Producto, 
  ImagenProducto
} = require('../models/asociaciones');

async function agregarProductofavorito(usuarioId, productoId){
  if(!usuarioId || !productoId) return null;

  const product = await Producto.findByPk(productoId, {
    attributes:['producto_id']
  });
    
  if(!product) return null;

  const [favorite, created] = await Favorito.findOrCreate({
    where:{
      usuario_id: usuarioId,
      producto_id: productoId
    },
    defaults:{
      usuario_id: usuarioId,
      producto_id: productoId
    }
  });
  
  return {favorite, created}
}


async function eliminarProductofavorito(usuarioId, productoId){
    if(!usuarioId || !productoId) return 0;

    return Favorito.destroy({
        where:{
            usuario_id: usuarioId,
            producto_id: productoId
        }
    });
}


async function buscarProductosFavoritos (usuarioId){
  if(!usuarioId) return [];

  return Favorito.findAll({
    where:{
      usuario_id: usuarioId
    },
    include:[
      {
        model: Producto,
        as: 'producto',
        include:[{
          model: ImagenProducto,
          as:'imagenes',
          attributes:['url', 'orden'],
          separate: true,
          order:[['orden', 'ASC']]
        }]
      }
    ],
    order:[['creado_en', 'DESC']]
  })
}


module.exports ={
    agregarProductofavorito,
    eliminarProductofavorito,
    buscarProductosFavoritos
}