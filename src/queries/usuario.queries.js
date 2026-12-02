const { Op, fn, col } = require('sequelize');
const { Usuario } = require('../models/asociaciones');

async function buscarUsuarioPorEmail(email, {incluirHash = false} = {}){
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

async function crearUsuario(datosUsuario){
  const usuarioCreado = Usuario.create(datosUsuario);

  return Usuario.findByPk(usuarioCreado.id, {
    attributes: {
      exclude: ['hash']
    }
  });
}

async function actualizarHashUsuario(usuarioId, nuevoHash){
  if(!usuarioId || !nuevoHash) return null;

  const [filasActualizadas] = await Usuario.update(
    { hash: nuevoHash },
    { where: {usario_id: usuarioId}}
  );

  return filasActualizadas > 0
}

module.exports = {
  buscarUsuarioPorEmail,
  buscarUsuarioPorNombreUsuario,
  crearUsuario,
  actualizarHashUsuario
};