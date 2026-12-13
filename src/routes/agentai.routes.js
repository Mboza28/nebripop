const express = require('express');
const { verifyToken } = require('../middlewares/auth.middleware');
const { validateAskAgent } = require('../middlewares/ai.middleware');
const { askAgent } = require('../controllers/ai.controller');

const router = express.Router()

router.post('/agentai', verifyToken, validateAskAgent, askAgent)

module.router = router