const express = require('express');
const {verificarToken} = require('../middlewares/auth.middleware');
const { agregarfavorito, quitarfavorito, mostrarFavorito } = require('../controllers/favorite.controller')

const router = express.Router();

router.post('/favorites', verificarToken, agregarfavorito)

router.delete('/favorites/:productId', verificarToken, quitarfavorito)

router.get('/perfil/favorites', verificarToken, mostrarFavorito)