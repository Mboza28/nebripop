const { Op } = require('sequelize');
const { Usuario, Producto, Conversacion, Bloqueo } = require('../models/asociaciones');

const atributosUsuario = ['usuario_id', 'nombre_usuario', 'reputacion', 'verificado'];
const atributosProducto = ['producto_id', 'titulo', 'precio', 'estado_publi'];

const includesConversacion = [
  { model: Usuario, as: 'comprador', attributes: atributosUsuario },
  { model: Usuario, as: 'vendedor', attributes: atributosUsuario },
  { model: Producto, as: 'producto', attributes: atributosProducto },
];

async function buscarChatUsuario (usuarioId){
  if(!usuarioId) return [];
  return Conversacion.findAll({
    where:{
      [Op.or]:[
        {comprador_id: usuarioId},
        {vendedor_id: usuarioId}
      ]
    },
    include: includesConversacion,
    order:[['creada_en', 'DESC']]
  })
}

async function obtenerConversacionPorId(conversacionId) {
  if (!conversacionId) return null;
  return Conversacion.findByPk(conversacionId, { include: includesConversacion });
}

async function crearNuevoChat({ compradorId, productoId }) {
  if (!compradorId || !productoId) {
    return { error: 'datos_invalidos' };
  }

  const producto = await Producto.findByPk(productoId, {
    attributes: ['producto_id', 'vendedor_id', 'estado_publi'],
  });

  if (!producto) {
    return { error: 'producto_no_encontrado' };
  }

  if (String(producto.vendedor_id) === String(compradorId)) {
    return { error: 'autoconversacion' };
  }

  const bloqueo = await Bloqueo.findOne({
    where: {
      [Op.or]: [
        { usuario_id: compradorId, usuario_bloqueado_id: producto.vendedor_id },
        { usuario_id: producto.vendedor_id, usuario_bloqueado_id: compradorId },
      ],
    },
  });

  if (bloqueo) {
    return { error: 'bloqueado' };
  }

  const existente = await Conversacion.findOne({
    where: {
      comprador_id: compradorId,
      vendedor_id: producto.vendedor_id,
      producto_id: productoId,
    },
  });

  if (existente) {
    const conversacion = await obtenerConversacionPorId(existente.conversacion_id);
    return { conversacion, creada: false };
  }

  if (producto.estado_publi !== 'activo') {
    return { error: 'producto_no_disponible' };
  }

  const [conversacion, creada] = await Conversacion.findOrCreate({
    where: {
      comprador_id: compradorId,
      vendedor_id: producto.vendedor_id,
      producto_id: productoId,
    },
    defaults: {
      comprador_id: compradorId,
      vendedor_id: producto.vendedor_id,
      producto_id: productoId,
    },
  });

  const resultado = await obtenerConversacionPorId(conversacion.conversacion_id);

  return { conversacion: resultado, creada };
}

module.exports = {
  buscarChatUsuario,
  obtenerConversacionPorId,
  crearNuevoChat
}; 