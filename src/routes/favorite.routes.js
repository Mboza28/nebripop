const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const { removeFavorite, addFavorite, showFavorite } = require('../controllers/favorite.controller');

const router = express.Router();

router.post('/favorites', verifyToken, addFavorite);

router.delete('/favorites/:productId', verifyToken, removeFavorite);

router.get('/perfil/favorites', verifyToken, showFavorite);