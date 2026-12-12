const express = require('express');
const router = express.Router();
const {
  showMainCategories,
  showSubcategories
} = require('../controllers/category.controller');

router.get('/main', showMainCategories);

router.get('/subcategories/:categoria_padre_id', showSubcategories);

module.exports = router;