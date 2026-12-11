const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const {
    showProfile, 
    showMyProfile, 
    showReviewsUser, 
    showAchievements, 
    showBlockedUsers,
    mostrarTicketsSoporteUsuarioPerfil, 
    mostrarTransaccionUsuarioPerfil , 
    addBlockedUser, 
    removeBlockedUser,
    modifyUserData
} = require('../controllers/user.controller');

const router = express.Router();

router.get('/me', verifyToken, showMyProfile);

router.put('/me', verifyToken, modifyUserData);

router.delete('/me', verifyToken, /** FALTA BORRAR UN USUARIO*/);

router.get('/me/blocked', verifyToken, showBlockedUsers);

router.post('/me/blocked', verifyToken, addBlockedUser);

router.get('/me/achievements', verifyToken, showAchievements);

//Las parametrizadas deben ir al final para evitar colisiones con rutas con mismo numero de segmentos
router.delete('/me/blocked/:id', verifyToken, removeBlockedUser);

router.get('/:id/reviews', showReviewsUser);

router.get('/:id', showProfile);

router.get('/perfil/tickets-soporte', verifyToken, mostrarTicketsSoporteUsuarioPerfil);

router.get('/perfil/transacciones', verifyToken, mostrarTransaccionUsuarioPerfil);

module.exports = router;