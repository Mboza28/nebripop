const express = require('express');
const { verifyToken, authRol } = require('../middlewares/auth.middleware');
const {
  showMeetingPoints,
  showMeetingPointById,
  createMeetingPoint,
  updateMeetingPoint,
  deleteMeetingPoint
} = require('../controllers/meetingpoint.controller');

const router = express.Router();

router.get('/', verifyToken, showMeetingPoints);

router.get('/:id', verifyToken, showMeetingPointById);

router.post('/', verifyToken, authRol('administrador'), createMeetingPoint);

router.put('/:id', verifyToken, authRol('administrador'), updateMeetingPoint);

router.delete('/:id', verifyToken, authRol('administrador'), deleteMeetingPoint);

module.exports = router;