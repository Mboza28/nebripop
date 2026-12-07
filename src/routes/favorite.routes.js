const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const { 
  removeFavorite, 
  addFavorite, 
  showFavorite 
} = require('../controllers/favorite.controller');

const router = express.Router();

router.post('/', verifyToken, addFavorite);

router.delete('/:productId', verifyToken, removeFavorite);

router.get('/', verifyToken, showFavorite);

module.exports = router;