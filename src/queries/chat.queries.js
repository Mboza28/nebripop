const { Op, fn, col } = require('sequelize');
const { Usuario, Producto, ImagenProducto, Valoracion, Logro, UsuarioLogro, Favorito, Conversacion, Bloqueo,
TicketSoporte, Transaccion, PuntoEncuentro } = require('../models/asociaciones');

async function buscarChatUsuario (usuarioId){
  if(!usuarioId) return [];
  return Conversacion.findAll({
    where:{
      [Op.or]:[
        {comprador_id: usuarioId},
        {vendedor_id: usuarioId}
      ]
    },
    include:[
      {
        model: Usuario,
        as: 'comprador',
        attributes: ['usuario_id', 'nombre_usuario', 'reputacion', 'verificado']
      },
      {
        model: Usuario,
        as: 'vendedor',
        attributes:['usuario_id', 'nombre_usuario', 'reputacion', 'verificado']
      },
      {
        model: Producto,
        as: 'producto',
        attributes:['producto_id', 'titulo', 'precio', 'estado_publi']
      }
    ],
    order:[['creada_en', 'DESC']]
  })
}

module.exports = { buscarChatUsuario };