const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const {
    showProfile, showProductsProfile, mostrarValoracionesPerfil, mostrarLogrosPerfil,
    mostrarProductosfavoritosPerfil, mostrarChatPerfil, mostrarUsuariosBloqueadosPerfil,
    mostrarTicketsSoporteUsuarioPerfil, mostrarTransaccionUsuarioPerfil
    } = require('../controllers/user.controller');

const router = express.Router();

router.get('/me', verifyToken, showProfile);

router.put('/me', verifyToken, /**FALTA MODIFICAR PERFIL*/ )

router.get('/me/blocked', verifyToken, mostrarUsuariosBloqueadosPerfil);

router.post('/me/blocked', verifyToken, /**FALTA AÑADIR UN BLOQUEADO*/)

router.delete('/me/blocked', verifyToken, /**FALTA AÑADIR BORRADO DE UN BLOQUEADO */)

router.get('/me/achievements', verifyToken, mostrarLogrosPerfil);

router.get('/perfil/valoraciones', verifyToken, mostrarValoracionesPerfil);

router.get('/perfil/favoritos', verifyToken, mostrarProductosfavoritosPerfil);

router.get('/perfil/chats', verifyToken, mostrarChatPerfil);

router.get('/perfil/tickets-soporte', verifyToken, mostrarTicketsSoporteUsuarioPerfil);

router.get('/perfil/transacciones', verifyToken, mostrarTransaccionUsuarioPerfil);

module.exports = router;