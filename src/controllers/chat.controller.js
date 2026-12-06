const { buscarChatUsuario, obtenerConversacionPorId, crearNuevoChat } = require('../queries/chat.queries');

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;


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
        const { product_id } = req.body;
        
        if (!UUID_REGEX.test(comprador_id)) {
            return res.status(400).json({
                ok: false,
                mensaje: 'El ID de usuario no es válido.',
            });
        }

        const result = await crearNuevoChat({compradorId: comprador_id, productId: product_id})
        
        if(result.error) {
            const error = 
        }
    }
    catch (error) {
        return next(error);
    }
}

module.exports = { showChats, addChat }