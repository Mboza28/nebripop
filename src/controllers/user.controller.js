const { 
    buscarUsuarioPorEmail,
    buscarUsuarioPublicoPorId, 
    buscarUsuarioPorNombreUsuario,
    buscarUsuarioPorId, 
    buscarValoracionesUsuario, 
    buscarLogrosUsuario, 
    buscarUsuariosBloqueados, 
    añadirUsuarioBloqueado, 
    eliminarUsuarioBloqueado,
    modificarDatosUsuario,
    eliminarUsuarioPorId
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

async function modifyUserData(req, res, next){
    try {
        const userId = req.usuario.usuario_id;
        const { email, userName , biografia } = req.body || {};

        const data = {};

        if ( email !== undefined) {
            if(typeof email !== 'string'){
                return res.status(400).json({
                    ok: false,
                    mensaje: "El email debe ser un texto."
                });
            }    
        

            const normalizedEmail = email.trim().toLowerCase();

            if(!normalizedEmail){
                return res.status(400).json({
                    ok: false,
                    mensaje: "El email es obligatorio."
                });
            }

            if(normalizedEmail.length > 150){
                return res.status(400).json({
                    ok: false,
                    mensaje: "El email no puede superar 150 caracteres."
                });
            }

            data.email = normalizedEmail;
        }

        if ( userName !== undefined) {
            if(typeof userName !== 'string'){
                return res.status(400).json({
                    ok: false,
                    mensaje: "El nombre de usuario debe ser un texto."
                });
            }    
        

            const normalizedUserName = userName.trim().toLowerCase();

            if(!normalizedUserName){
                return res.status(400).json({
                    ok: false,
                    mensaje: "El nombre de usuario es obligatorio"
                })
            }

            if (normalizedUserName.length < 3 || normalizedUserName.length > 50) {
                return res.status(400).json({
                    ok: false,
                    mensaje: 'El nombre de usuario debe tener entre 3 y 50 caracteres.'
                });
            }

            data.nombre_usuario = normalizedUserName;
        }

        if (biografia !== undefined) {
            if (biografia === null) {
                data.biografia = null;
            } else if (typeof biografia === 'string') {
                const normalizedBio = biografia.trim();

                if (normalizedBio.length > 255) {
                    return res.status(400).json({
                        ok: false,
                        mensaje: 'La biografia no puede superar los 255 caracteres.'
                    });
                }

                data.biografia = normalizedBio;
                if(data.biografia === ''){
                    data.biografia = null;
                } 

            } else {
                return res.status(400).json({
                    ok: false,
                    mensaje: 'La biografia debe ser texto.'
                });
            }
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                ok: false,
                mensaje: 'Debes enviar al menos un campo para modificar: email, nombre de usuario o biografia.'
            });
        }

        if(data.email) {
            const existEmail = await buscarUsuarioPorEmail(data.email);
            
            if(existEmail && String(existEmail.usuario_id) !== String(userId)){
                return res.status(409).json({
                    ok: false,
                    mensaje: "El email ya esta registrado."
                })
            }
        }

        if(data.nombre_usuario){
            const existUserName = await buscarUsuarioPorNombreUsuario(data.nombre_usuario)

            if(existUserName && String(existUserName.usuario_id) !== String(userId)){
                return res.status(409).json({
                    ok: false,
                    mensaje: "El nombre de usuario ya esta en uso."
                })
            }
        }

        const updatedUser = await modificarDatosUsuario(userId, data);

        if (!updatedUser) {
            return res.status(404).json({
                ok: false,
                mensaje: 'Usuario no encontrado.'
            });
        }

        return res.status(200).json({
            ok: true,
            mensaje: 'Perfil actualizado correctamente.',
            user: updatedUser
        });
        
    } catch (error) {
        return next(error);
    }
}

async function deleteUser(req, res, next){
    try {
        const userId = req.usuario.usuario_id;

        const removed = await eliminarUsuarioPorId(userId);

        if(!removed){
            return res.status(404).json({
                ok: false,
                mensaje: "Usuario no encontrado."
            })
        }

        res.clearCookie('nebripop_token', { path: '/' });

        return res.status(200).json({
            ok: true,
            mensaje: "Usuario eliminado con exito."
        })
    } catch (error) {
        return next(error);
    }
    
}

module.exports = { 
    UUID_REGEX,
    showProfile, 
    showMyProfile, 
    showReviewsUser, 
    showAchievements, 
    addBlockedUser, 
    removeBlockedUser,
    showBlockedUsers,
    modifyUserData,
    deleteUser
};
