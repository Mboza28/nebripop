const { 
  crearTicketSoporte, 
  buscarTodosLosTickets, 
  buscarTicketsPorUsuario, 
  buscarTicketPorId, 
  actualizarTicketSoporte 
} = require('../queries/support.queries');
const Transaccion = require('../models/Transaccion');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function createTicket(req, res, next) {
  try {
    const { asunto, descripcion, transaccion_id } = req.body;
    const usuarioId = req.usuario.usuario_id;

    if (typeof asunto !== 'string' || !asunto.trim() || asunto.trim().length > 200) {
      return res.status(400).json({
        ok: false,
        mensaje: 'El asunto es obligatorio y no puede superar los 200 caracteres.'
      });
    }

    if (typeof descripcion !== 'string' || !descripcion.trim()) {
      return res.status(400).json({
        ok: false,
        mensaje: 'La descripción es obligatoria.'
      });
    }

    let transaccionId = null;

    if (transaccion_id !== undefined && transaccion_id !== null) {
      if (typeof transaccion_id !== 'string' || !UUID_REGEX.test(transaccion_id)) {
        return res.status(400).json({ ok: false, mensaje: 'El ID de la transacción no es válido.' });
      }

      const transaccion = await Transaccion.findByPk(transaccion_id);
      if (!transaccion) {
        return res.status(404).json({ ok: false, mensaje: 'La transacción no existe.' });
      }

      const esParticipante =
        transaccion.comprador_id === usuarioId ||
        transaccion.vendedor_id === usuarioId;

      if (!esParticipante) {
        return res.status(403).json({
          ok: false,
          mensaje: 'No puedes vincular un ticket a una transacción en la que no participas.'
        });
      }

      transaccionId = transaccion_id;
    }

    const ticket = await crearTicketSoporte({
      asunto: asunto.trim(),
      descripcion: descripcion.trim(),
      transaccion_id: transaccionId,
      usuario_id: usuarioId,
      usuario_administrador_id: null
    });

    return res.status(201).json({
      ok: true,
      mensaje: 'Ticket de soporte creado correctamente.',
      ticket
    });
  } catch (error) {
    return next(error);
  }
}

async function getTickets(req, res, next) {
  try {
    const { rol, usuario_id } = req.usuario;
    const esAdministrador = rol === 'administrador';

    const tickets = esAdministrador
      ? await buscarTodosLosTickets()
      : await buscarTicketsPorUsuario(usuario_id);

    return res.status(200).json({
      ok: true,
      scope: esAdministrador ? 'all' : 'own',
      tickets
    });
  } catch (error) {
    return next(error);
  }
}

function puedeAccederAlTicket(ticket, usuario) {
  return (
    ticket.usuario_id === usuario.usuario_id ||
    usuario.rol === 'administrador' ||
    ticket.usuario_administrador_id === usuario.usuario_id
  );
}

async function getTicketById(req, res, next) {
  try {
    const { id } = req.params;

    if (!UUID_REGEX.test(id)) {
      return res.status(400).json({ 
        ok: false, 
        mensaje: 'El ID del ticket no es válido.' 
      });
    }

    const ticket = await buscarTicketPorId(id);
    if (!ticket) {
      return res.status(404).json({ 
        ok: false, 
        mensaje: 'El ticket no existe.' 
      });
    }

    if (!puedeAccederAlTicket(ticket, req.usuario)) {
      return res.status(403).json({
        ok: false,
        mensaje: 'No tienes permisos para ver este ticket.'
      });
    }

    return res.status(200).json({ ok: true, ticket });
  } catch (error) {
    return next(error);
  }
}

const ESTADOS_TICKET = ['abierto', 'en_proceso', 'cerrado'];

async function updateTicket(req, res, next) {
  try {
    const { id } = req.params;

    if (!UUID_REGEX.test(id)) {
      return res.status(400).json({ 
        ok: false, 
        mensaje: 'El ID del ticket no es válido.' 
      });
    }

    const ticket = await buscarTicketPorId(id);
    if (!ticket) {
      return res.status(404).json({ 
        ok: false, 
        mensaje: 'El ticket no existe.' 
      });
    }

    const { estado, respuesta } = req.body;
    const datos = {};

    if (estado !== undefined) {
      if (!ESTADOS_TICKET.includes(estado)) {
        return res.status(400).json({
          ok: false,
          mensaje: `Estado no válido. Permitidos: ${ESTADOS_TICKET.join(', ')}.`
        });
      }
      datos.estado = estado;
    }

    if (respuesta !== undefined) {
      if (respuesta === null) {
        datos.respuesta = null;
      } else if (typeof respuesta === 'string' && respuesta.trim()) {
        datos.respuesta = respuesta.trim();
      } else {
        return res.status(400).json({
          ok: false,
          mensaje: 'La respuesta debe ser texto no vacío o null.'
        });
      }
    }

    if (Object.keys(datos).length === 0) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Debes enviar al menos un campo: estado o respuesta.'
      });
    }

    // El admin que modifica el ticket queda como administrador asignado
    datos.usuario_administrador_id = req.usuario.usuario_id;

    const ticketActualizado = await actualizarTicketSoporte(id, datos);

    return res.status(200).json({
      ok: true,
      mensaje: 'Ticket actualizado correctamente.',
      ticket: ticketActualizado
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { 
  createTicket, 
  getTickets, 
  getTicketById, 
  updateTicket 
};