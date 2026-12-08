const express = require('express');
const router = express.Router();
const {obtainMainCategories, obtainSubcategories} = require('../controllers/categories.controller');

router.get('/main', obtainMainCategories);

router.get('/subcategories/:categoria_padre_id', obtainSubcategories);

module.exports = router;