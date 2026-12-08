const { TicketSoporte, Usuario, Transaccion } = require('../models/asociaciones');

const TICKET_INCLUDES = [
  {
    model: Usuario,
    as: 'usuario',
    attributes: ['usuario_id', 'nombre_usuario', 'rol', 'reputacion', 'verificado']
  },
  {
    model: Usuario,
    as: 'administrador',
    attributes: ['usuario_id', 'nombre_usuario', 'rol', 'reputacion', 'verificado']
  },
  {
    model: Transaccion,
    as: 'transaccion',
    attributes: ['transaccion_id', 'tipo', 'estado', 'precio_final']
  }
];

async function crearTicketSoporte(datos) {
  return TicketSoporte.create(datos);
}

async function buscarTodosLosTickets() {
  return TicketSoporte.findAll({
    include: TICKET_INCLUDES,
    order: [['fecha', 'DESC']]
  });
}

async function buscarTicketsPorUsuario(usuarioId) {
  if (!usuarioId) return [];

  return TicketSoporte.findAll({
    where: { usuario_id: usuarioId },
    include: TICKET_INCLUDES,
    order: [['fecha', 'DESC']]
  });
}

async function buscarTicketPorId(ticketId) {
  return TicketSoporte.findByPk(ticketId, {
    include: TICKET_INCLUDES
  });
}

async function actualizarTicketSoporte(ticketId, datos) {
  await TicketSoporte.update(datos, {
    where: { ticket_soporte_id: ticketId }
  });

  return TicketSoporte.findByPk(ticketId, {
    include: TICKET_INCLUDES
  });
}

module.exports = { crearTicketSoporte, buscarTicketsPorUsuario, buscarTodosLosTickets, buscarTicketPorId, actualizarTicketSoporte };