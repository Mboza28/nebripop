const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const {
    showProfile, showReviewsUser, showAchievements, mostrarChatPerfil, showBlockedUsers,
    mostrarTicketsSoporteUsuarioPerfil, mostrarTransaccionUsuarioPerfil } = require('../controllers/user.controller');

const router = express.Router();

router.get('/me', verifyToken, showProfile);

router.put('/me', verifyToken, /**FALTA MODIFICAR PERFIL*/ )

router.get('/me/blocked', verifyToken, showBlockedUsers);

router.post('/me/blocked', verifyToken, /**FALTA AÑADIR UN BLOQUEADO*/)

router.delete('/me/blocked', verifyToken, /**FALTA AÑADIR BORRADO DE UN BLOQUEADO */)

router.get('/me/achievements', verifyToken, showAchievements);

router.get('/:id/reviews', verifyToken, showReviewsUser);

//router.get('/perfil/favoritos', verifyToken, mostrarProductosfavoritosPerfil); ESTO LO MIGRA HUGO

router.get('/perfil/chats', verifyToken, mostrarChatPerfil);

router.get('/perfil/tickets-soporte', verifyToken, mostrarTicketsSoporteUsuarioPerfil);

router.get('/perfil/transacciones', verifyToken, mostrarTransaccionUsuarioPerfil);

module.exports = router;