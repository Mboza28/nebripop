const { buscarUsuarioPorId, buscarProductosPorUsuario, buscarValoracionesUsuario, buscarLogrosUsuario,
    buscarProductosFavoritos, buscarChatUsuario, buscarUsuariosBloqueados, buscarTicketsSoporteUsuario,
buscarTransaccionUsuario} = require('../queries/usuario.queries');

async function mostrarPerfil(req, res, next) {
  try {
    const usuario = await buscarUsuarioPorId(req.usuario.usuario_id);

    if (!usuario) {
      return res.status(404).json({ ok: false, mensaje: 'Usuario no encontrado' });
    }

    return res.status(200).json({ ok: true, usuario });
  } catch (error) {
    return next(error);
  }
}

async function mostrarProductosPerfil(req, res, next) {
  try {
    const productos = await buscarProductosPorUsuario(req.usuario.usuario_id);

    return res.status(200).json({ ok: true, productos });
  } catch (error) {
    return next(error);
  }
}

async function mostrarValoracionesPerfil(req, res, next){
    try{
        const valoraciones = await buscarValoracionesUsuario(req.usuario.usuario_id);
        return res.status(200).json({ok: true, valoraciones});
    }catch (error){
        return next(error);
    }
}

async function mostrarLogrosPerfil(req, res, next){
    try{
        const logros = await buscarLogrosUsuario(req.usuario.usuario_id);
        return res.status(200).json({ok: true, logros})
    }catch (error){
        return next(error);
    }
}

async function mostrarProductosfavoritosPerfil (req, res, next){
try{
    const favoritos = await buscarProductosFavoritos(req.usuario.usuario_id);
    return res.status(200).json({ok:true, favoritos})
}catch (error){
    return next(error);
}
}


async function mostrarChatPerfil(req, res, next){
    try{
        const chats = await buscarChatUsuario(req.usuario.usuario_id); 
        return res.statu(200).json({ok:true, chats})
    }catch (error){
        return next(error);
    }
}

async function mostrarUsuariosBloqueadosPerfil(req, res, next){
    try{
        const bloqueados = await buscarUsuariosBloqueados(req.usuario.usuario_id);
        return res.status(200).json({ok:true, bloqueados})
    }catch (error){
        return next(error);
    }
}

async function mostrarTicketsSoporteUsuarioPerfil(req, res, next){
    try{
        const tickets = await buscarTicketsSoporteUsuario(req.usuario.usuario_id);
        return res.status(200).json({ok:true}, tickets)
    }catch (error){
        return next(error)
    }
}


async function mostrarTransaccionUsuarioPerfil(req, res, next){
    try{
        const transacciones = await buscarTransaccionUsuario(req.usuario.usuario_id);
        return res.status(200).json({ok:true}, transacciones)
    }catch (error){
        return next(error)
    }
}

module.exports = { mostrarPerfil, mostrarProductosPerfil, mostrarValoracionesPerfil, mostrarLogrosPerfil, mostrarProductosfavoritosPerfil,
    mostrarChatPerfil, mostrarUsuariosBloqueadosPerfil, mostrarTicketsSoporteUsuarioPerfil, mostrarTransaccionUsuarioPerfil};
