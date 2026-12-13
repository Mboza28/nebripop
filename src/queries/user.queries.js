const { Op } = require('sequelize');
const { 
  Usuario, 
  Producto, 
  Valoracion, 
  Logro, 
  UsuarioLogro, 
  Bloqueo,
  TicketSoporte, 
  Transaccion, 
  PuntoEncuentro 
} = require('../models/asociaciones');

async function buscarUsuarioPorEmail(email, incluirHash = false){
  if (!email) return null;

  const emailNormalizado = email.trim().toLowerCase();

  return Usuario.findOne({
    where: { 
      email: emailNormalizado 
    },
    attributes: incluirHash ? undefined : {exclude: ['hash']}
  });
}

async function buscarUsuarioPorNombreUsuario(nombreUsuario){
  if(!nombreUsuario) return null;

  const nombreNormalizado = nombreUsuario.trim().toLowerCase();

  return Usuario.findOne({
    where: {
      nombre_usuario: nombreNormalizado
    },
    attributes: {
      exclude: ['hash']
    }
  })
}

async function buscarUsuarioPorId(usuarioId){
  if (!usuarioId) return null;

  return Usuario.findByPk(usuarioId, {
    attributes: {
      exclude: ['hash']
    }
  });
}

async function buscarUsuarioPublicoPorId(usuarioId){
  if(!usuarioId) return null;

  return Usuario.findByPk(usuarioId,{
    attributes: ['usuario_id', 'nombre_usuario', 'reputacion', 'biografia', 'verificado', 'creado_en', 'rol']
  });
}

async function crearUsuario(datosUsuario){
  const usuarioCreado = await Usuario.create(datosUsuario);

  return Usuario.findByPk(usuarioCreado.usuario_id, {
    attributes: {
      exclude: ['hash']
    }
  });
}

async function actualizarHashUsuario(usuarioId, nuevoHash){
  if(!usuarioId || !nuevoHash) return null;

  const [filasActualizadas] = await Usuario.update(
    { hash: nuevoHash },
    { where: {usuario_id: usuarioId}}
  );

  return filasActualizadas > 0
}

async function buscarValoracionesUsuario(usuarioId){
  if(!usuarioId) return [];

  return Valoracion.findAll({
    where:{evaluado_id:usuarioId},
    include:[
      {
        model: Usuario,
        as: 'evaluador',
        attributes: ['usuario_id', 'nombre_usuario', 'biografia', 'reputacion', 'verificado']
      }
    ],
    order: [['fecha', 'DESC']]
  })
}

async function buscarLogrosUsuario (usuarioId){
  if(!usuarioId) return [];

  return UsuarioLogro.findAll({
    where:{
      usuario_id: usuarioId
    },
    include:[
      {
        model: Logro,
        as: 'logro',
        attributes: ['logro_id', 'nombre', 'descripcion', 'icono_url']
      }
    ],
    order:[['fecha_obtencion', 'DESC']]
  });
}

async function buscarUsuariosBloqueados(usuarioId){
  if(!usuarioId) return [];
  return Bloqueo.findAll({
    where:{
      usuario_id: usuarioId
    },
    include:[
      {
        model: Usuario,
        as: 'bloqueado',
        attributes:['usuario_id', 'nombre_usuario', 'reputacion', 'verificado']
      }
    ],
    order:[['fecha', 'DESC']]
  })
}

async function añadirUsuarioBloqueado({usuarioId, usuarioBloqueadoId, motivo}){
  const[bloqueo, creado] = await Bloqueo.findOrCreate({
    where: {
      usuario_id: usuarioId,
      usuario_bloqueado_id: usuarioBloqueadoId,
    },
    defaults: {
      usuario_id: usuarioId,
      usuario_bloqueado_id: usuarioBloqueadoId,
      motivo: motivo || null,
    },
  });

  return { bloqueo, creado };
}

async function eliminarUsuarioBloqueado(usuarioId, usuarioBloqueadoId){
  return Bloqueo.destroy({
    where:{
      usuario_id: usuarioId,
      usuario_bloqueado_id: usuarioBloqueadoId
    }
  });
}

async function modificarDatosUsuario(datosUsuario){
  
}

module.exports = {
  buscarUsuarioPorEmail,
  buscarUsuarioPorNombreUsuario,
  buscarUsuarioPorId,
  buscarUsuarioPublicoPorId,
  crearUsuario,
  actualizarHashUsuario,
  buscarValoracionesUsuario,
  buscarLogrosUsuario,
  buscarUsuariosBloqueados,
  añadirUsuarioBloqueado,
  eliminarUsuarioBloqueado,
  modificarDatosUsuario
};