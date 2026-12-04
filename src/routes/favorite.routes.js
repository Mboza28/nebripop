const express = require('express');
const {verificarToken} = require('../middlewares/auth.middleware');
const { removeFavorite, addFavorite, showFavorite } = require('../controllers/favorite.controller')

const router = express.Router();

router.post('/favorites', verificarToken, addFavorite)

router.delete('/favorites/:productId', verificarToken, removeFavorite)

router.get('/perfil/favorites', verificarToken, showFavorite)