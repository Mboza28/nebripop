const { Op, fn, col } = require('sequelize');
const { Usuario, Producto, ImagenProducto, Valoracion, Logro, UsuarioLogro, Favorito, Conversacion, Bloqueo,
TicketSoporte, Transaccion, PuntoEncuentro } = require('../models/asociaciones');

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
module.exports = { buscarProductosPorUsuario }