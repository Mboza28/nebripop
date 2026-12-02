const express = require('express');
const {verificarToken} = require('../middlewares/auth.middleware');
const {
    mostrarPerfil, mostrarProductosPerfil, mostrarValoracionesPerfil, mostrarLogrosPerfil,
    mostrarProductosfavoritosPerfil, mostrarChatPerfil, mostrarUsuariosBloqueadosPerfil,
    mostrarTicketsSoporteUsuarioPerfil, mostrarTransaccionUsuarioPerfil
    } = require('../controllers/user.controller');

const router = express.Router();

router.get('/perfil', verificarToken, mostrarPerfil);

router.get('/perfil/productos', verificarToken, mostrarProductosPerfil);

router.get('/perfil/valoraciones', verificarToken, mostrarValoracionesPerfil);

router.get('/perfil/logros', verificarToken, mostrarLogrosPerfil);

router.get('/perfil/favoritos', verificarToken, mostrarProductosfavoritosPerfil);

router.get('/perfil/chats', verificarToken, mostrarChatPerfil);

router.get('/perfil/bloqueados', verificarToken, mostrarUsuariosBloqueadosPerfil);

router.get('/perfil/tickets-soporte', verificarToken, mostrarTicketsSoporteUsuarioPerfil);

router.get('/perfil/transacciones', verificarToken, mostrarTransaccionUsuarioPerfil);

module.exports = router;