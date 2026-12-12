const { 
    buscarUsuarioPublicoPorId, 
    buscarUsuarioPorId, 
    buscarValoracionesUsuario, 
    buscarLogrosUsuario, 
    buscarUsuariosBloqueados, 
    buscarTicketsSoporteUsuario, 
    buscarTransaccionUsuario,
    añadirUsuarioBloqueado, 
    eliminarUsuarioBloqueado,
    modificarDatosUsuario
} = require('../queries/user.queries');

// Validación rápida de UUID v4 / formato UUID estándar
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function showMyProfile(req, res, next){
  try {
    const user = await buscarUsuarioPorId(req.usuario.usuario_id);

    if (!user) {
      return res.status(404).json({ 
        ok: false, 
        mensaje: 'Usuario no encontrado'
    });
    }

    return res.status(200).json({ 
        ok: true, 
        user
    });
  } catch (error) {
    return next(error);
  }
}

async function showProfile(req, res, next){
    try {
        const userId = req.params.id;

        if (!UUID_REGEX.test(userId)) {
            return res.status(400).json({
                ok: false,
                mensaje: 'El ID de usuario no es válido.',
            });
        }

        const user = await buscarUsuarioPublicoPorId(userId);

        if (!user) {
            return res.status(404).json({ 
                ok: false, 
                mensaje: 'Usuario no encontrado'
            });
        }

        return res.status(200).json({ 
            ok: true, 
            user
        });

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
        return res.status(200).json({
            ok: true, 
            scores
        });
    }catch (error){
        return next(error);
    }
}

async function showAchievements(req, res, next){
    try{
        const achievements = await buscarLogrosUsuario(req.usuario.usuario_id);
        return res.status(200).json({
            ok: true, 
            achievements
        });
    }catch (error){
        return next(error);
    }
}

async function showBlockedUsers(req, res, next){
    try{
        const blocked = await buscarUsuariosBloqueados(req.usuario.usuario_id);
        return res.status(200).json({
            ok:true, 
            blocked
        })
    }catch (error){
        return next(error);
    }
}

async function addBlockedUser(req, res, next){
    try {
        const user_id = req.usuario.usuario_id;
        const {blocked_user_id, reason} = req.body || {};

        if(!blocked_user_id){
            return res.status(400).json({
                ok: false,
                mensaje: 'Debes indicar el usuario que quieres bloquear.'
            });
        }

        if(!UUID_REGEX.test(blocked_user_id)){
            return res.status(400).json({
                ok: false,
                mensaje: 'El ID de usuario no es válido.'
            });
        }

        if (String(user_id) === String(blocked_user_id)) {
            return res.status(400).json({
                ok: false,
                mensaje: 'No puedes bloquearte a ti mismo.'
            });
        }

        if (reason != null && (typeof reason !== 'string' || reason.trim().length > 250)) {
            return res.status(400).json({
                ok: false,
                mensaje: 'El motivo no puede superar los 250 caracteres.'
            });
        }

        const user = await buscarUsuarioPorId(blocked_user_id);
        if(!user){
            return res.status(404).json({
                ok: false,
                mensaje: 'El usuario no existe'
            });
        }

        const { bloqueo: block, creado: created } = await añadirUsuarioBloqueado({
            usuarioId: user_id,
            usuarioBloqueadoId: blocked_user_id,
            motivo: reason ? reason.trim() : null
        });

        return res.status(created ? 201 : 200).json({
            ok: true,
            mensaje: created
                ? 'Usuario bloqueado correctamente.'
                : 'El usuario ya estaba bloqueado.',
            block,
            created
        });

    } catch (error) {
        return next(error);
    }
}

async function removeBlockedUser(req, res, next){
    try {
        const userId = req.usuario.usuario_id;
        const userBlockedId = req.params.id;

        if(!userId || !userBlockedId){
            return res.status(400).json({
                ok: false, 
                mensaje: "Falta algún ID necesario."
            });
        }

        if(!UUID_REGEX.test(userBlockedId)){
            return res.status(400).json({
                ok: false, 
                mensaje: "El ID de usuario bloqueado no es válido."
            });
        }

        const removed = await eliminarUsuarioBloqueado(userId, userBlockedId);

        if(removed === 0){
            return res.status(404).json({ 
                ok: false, 
                mensaje: "Ese usuario no está bloqueado."
            });
        }

        return res.status(200).json({ 
            ok: true, 
            mensaje: 'Usuario desbloqueado correctamente.'
        });

    } catch (error) {
        return next(error);
    }
}

// Esta no debe ir aqui, debe ir en support.controller y hacer muchas mas verificaciones 
// de la request, te va a venir la info por un GET de la URL, accede con req.body y la limpias
// Y POR FAVOR; TODAS LAS FUNCIONES DE LOS CONTROLADORES   !!!! EN INGLES !!!!
// Solo dejamos en español las consultas de las queries a la base de datos y el modelado de las
// entidades, el resto tanto rutas como controladores como middlewares en ingles
async function mostrarTicketsSoporteUsuarioPerfil(req, res, next){
    try{
        const tickets = await buscarTicketsSoporteUsuario(req.usuario.usuario_id);
        return res.status(200).json({
            ok: true, 
            tickets
        });
    }catch (error){
        return next(error);
    }
}

// Con este controller mas de lo mismo, todo en ingles por favor y esta no está tampoco en este controlador
// Aqui estamos en el controlador del usuario, esta funcion corresponde a las rutas de transacciones !!
async function mostrarTransaccionUsuarioPerfil(req, res, next){
    try{
        const transacciones = await buscarTransaccionUsuario(req.usuario.usuario_id);
        return res.status(200).json({
            ok:true, 
            transacciones
        });
    }catch (error){
        return next(error);
    }
}

async function modifyUserData(req, res, next){
    try {
        const userId = req.usuario.usuario_id;

        if(!userId){
            return res.status(400).json({
                ok: false,
                mensaje: "ID de usuario no es valido."
            })
        }

        
    } catch (error) {
        return next(error);
    }
}

module.exports = { 
    showProfile, 
    showMyProfile, 
    showReviewsUser, 
    showAchievements, 
    addBlockedUser, 
    removeBlockedUser,
    showBlockedUsers, 
    mostrarTicketsSoporteUsuarioPerfil, 
    mostrarTransaccionUsuarioPerfil,
    modifyUserData
};
