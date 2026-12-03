const { buscarChatUsuario } = require('../queries/user.queries');

async function showChats(req, res, next){
    try{
        const chats = await buscarChatUsuario(req.usuario.usuario_id); 
        return res.statu(200).json({ok:true, chats})
    }catch (error){
        return next(error);
    }
}

module.exports = { showChats }