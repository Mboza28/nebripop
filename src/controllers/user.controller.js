const { buscarUsuarioPorId, buscarValoracionesUsuario, buscarLogrosUsuario, buscarProductosFavoritos, 
    buscarChatUsuario, buscarUsuariosBloqueados, buscarTicketsSoporteUsuario, buscarTransaccionUsuario
} = require('../queries/user.queries');

// Validación rápida de UUID v4 / formato UUID estándar
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function showProfile(req, res, next) {
  try {
    const user = await buscarUsuarioPorId(req.usuario.usuario_id);

    if (!user) {
      return res.status(404).json({ ok: false, mensaje: 'Usuario no encontrado' });
    }

    return res.status(200).json({ ok: true, user });
  } catch (error) {
    return next(error);
  }
}

async function showReviewsUser(req, res, next){
    
    try{
        const { id } = req.params;

        if (!UUID_REGEX.test(id)) {
            return res.status(400).json({
                ok: false,
                mensaje: 'El ID de usuario no es válido.',
        });
    }
        const scores = await buscarValoracionesUsuario(id);
        return res.status(200).json({ok: true, scores});
    }catch (error){
        return next(error);
    }
}

async function showAchievements(req, res, next){
    try{
        const achievements = await buscarLogrosUsuario(req.usuario.usuario_id);
        return res.status(200).json({ok: true, achievements})
    }catch (error){
        return next(error);
    }
}

async function showBlockedUsers(req, res, next){
    try{
        const bloqueados = await buscarUsuariosBloqueados(req.usuario.usuario_id);
        return res.status(200).json({ok:true, bloqueados})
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

module.exports = { showProfile, showReviewsUser, showAchievements, mostrarProductosfavoritosPerfil,
    mostrarChatPerfil, showBlockedUsers, mostrarTicketsSoporteUsuarioPerfil, mostrarTransaccionUsuarioPerfil};
