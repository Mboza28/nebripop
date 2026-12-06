const { register, login } = require('../controllers/auth.controller');
const { verifyToken } = require('../middlewares/auth.middleware')
const express = require('express')

const router = express.Router();

// RUTAS

router.post('/login', login);

router.post('/register', register);

router.post('/logout', verifyToken, (req, res) => {
  res.clearCookie('nebripop_token').json({mensaje: "Sesión cerrada correctamente. Token eliminado."});
  
})

router.post('/forgot-password', (req, res) => {
  const datosForm = req.body;

  // LLAMAR A UNA QUERY PARA VERIFICAR QUE datosForm.correo EXISTE EN LA BASE DE DATOS
  // MANDAR UN CORREO CON LINK DE CAMBIAR LA CONTRASEÑA
})

router.patch('/reset-password', (req, res) => {
  const datosForm = req.body;

  // LLAMAR A UNA QUERY CON PATCH PARA ACTUALIZAR EL CAMPO DE LA CONTRASEÑA DE ESE USUARIO
  // MANDARLE A LA PANTALLA DE INICIO CON SU ICONO DE PERFIL VISIBLE
})

module.exports = router;