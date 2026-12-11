const {
    buscarChatUsuario, 
    obtenerConversacionPorId, 
    crearNuevoChat,
    buscarMensajesConversacion, 
    crearMensaje
} = require('../queries/chat.queries');

const { crearNotificacion } = require('../queries/notification.queries');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function showChats(req, res, next){
    try{
        const chats = await buscarChatUsuario(req.usuario.usuario_id); 
        return res.status(200).json({ok:true, chats})
    }catch (error){
        return next(error);
    }
}

async function addChat(req, res, next){
    try {
        
        const comprador_id = req.usuario.usuario_id;
        const { product_id } = req.body || {};
        
        if(!product_id){
            return res.status(400).json({
                ok: false,
                mensaje: 'Debes indicar un producto'
            })
        }

        if (!UUID_REGEX.test(product_id)) {
            return res.status(400).json({
                ok: false,
                mensaje: 'El ID de producto no es válido.',
            });
        }

        const result = await crearNuevoChat({
            compradorId: comprador_id,
            productoId: product_id
        });

        if (result.error) {
            if (result.error === 'datos_invalidos') {
                return res.status(400).json({
                    ok: false,
                    mensaje: 'Faltan datos obligatorios para crear la conversación.',
                });
            }

            if (result.error === 'producto_no_encontrado') {
                return res.status(404).json({
                    ok: false,
                    mensaje: 'El producto no existe.',
                });
            }

            if (result.error === 'autoconversacion') {
                return res.status(400).json({
                    ok: false,
                    mensaje: 'No puedes iniciar una conversación contigo mismo.',
                });
            }

            if (result.error === 'bloqueado') {
                return res.status(403).json({
                    ok: false,
                    mensaje: 'No puedes iniciar esta conversación porque existe un bloqueo entre los usuarios.',
                });
            }

            if (result.error === 'producto_no_disponible') {
                return res.status(409).json({
                    ok: false,
                    mensaje: 'El producto no está disponible para iniciar una conversación.',
                });
            }

            return res.status(500).json({
                ok: false,
                mensaje: 'No se pudo crear la conversación.',
            });
        }

        return res.status(result.creada ? 201 : 200).json({
            ok: true,
            mensaje: result.creada ? 'Conversación creada correctamente.' : 'La conversación ya existía.',
            chat: result.conversacion,
            creada: result.creada
        });
    }
    catch (error) {
        return next(error);
    }
}

async function showMessages(req, res, next) {
    try {
        const { id } = req.params;

        if (!UUID_REGEX.test(id)) {
            return res.status(400).json({
                ok: false,
                mensaje: 'El ID de conversación no es válido.',
            });
        }

        const conversation = await obtenerConversacionPorId(id);

        if(!conversation){
            return res.status(404).json({
                ok: false,
                mensaje: 'Conversación no encontrada'
            });
        }

        const user_id = req.usuario.usuario_id;
        const isParticipant = String(conversation.comprador_id) === String(user_id) || String(conversation.vendedor_id) === String(user_id);

        if(!isParticipant){
            return res.status(403).json({
                ok: false,
                mensaje: 'No tienes acceso a esta conversacion'
            });
        }
        
        const messages = await buscarMensajesConversacion(id);

        return res.status(200).json({
            ok: true,
            messages
        });

    } catch (error) {
        return next(error);
    }
}

async function sendMessage(req, res, next) {
    try {
        const { id } = req.params;
        const { content } = req.body || {};
        const user_id = req.usuario.usuario_id;

        if (!UUID_REGEX.test(id)) {
            return res.status(400).json({
                ok: false,
                mensaje: 'El ID de conversación no es válido.'
            });
        }

        if (typeof content !== 'string' || !content.trim()) {
            return res.status(400).json({
                ok: false,
                mensaje: 'El mensaje no puede estar vacío.'
            });
        }

        const text = content.trim();

        if(text.length > 2000){
            return res.status(400).json({
                ok: false,
                mensaje: 'El mensaje no puede superar los 2000 caracteres.'
            });
        }

        const conversation = await obtenerConversacionPorId(id);

        if(!conversation){
            return res.status(404).json({
                ok: false,
                mensaje: 'Conversación no encontrada.'
            });
        }

        const isParticipant = String(conversation.comprador_id) === String(user_id) || String(conversation.vendedor_id) === String(user_id)
        
        if(!isParticipant){
            return res.status(403).json({
                ok: false,
                mensaje: 'No tienes acceso a esta conversacion.'
            });
        }

        const newMessage = await crearMensaje({
            conversacionId: id,
            usuarioId: user_id,
            contenido: text
        });

        if(!newMessage){
            return res.status(500).json({
                ok: false,
                mensaje: 'No se pudo enviar el mensaje'
            });
        }

        const destinatarioId = String(conversation.comprador_id) === String(user_id)
            ? conversation.vendedor_id
            : conversation.comprador_id;

        try {
            await crearNotificacion({
                usuarioId: destinatarioId,
                tipo: 'mensaje',
                titulo: 'Nuevo mensaje',
                contenido: `${req.usuario.nombre_usuario} te ha enviado un mensaje.`,
                referenciaId: id,
                url: `/chat/${id}`
            });
        } catch (notificacionError) {
            // Un fallo al notificar no debe impedir que el mensaje se envíe.
            console.error('No se pudo crear la notificación del mensaje:', notificacionError);
        }

        return res.status(201).json({
            ok: true,
            mensaje: 'Mensaje enviado correctamente.',
            nuevoMensaje: newMessage
        });

    } catch (error) {
        return next(error);
    }
}

module.exports = { 
    showChats, 
    addChat, 
    showMessages, 
    sendMessage 
}