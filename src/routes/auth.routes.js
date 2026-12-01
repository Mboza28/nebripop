const { register, login } = require('../controllers/auth.controller');

const router = express.Router();

const jwt_secreta = "ClaveSecretaToken";

// MIDDLEWARE PARA VERIFICAR SI EL USUARIO ESTÁ YA LOGEADO
const verificarLogin = (req, res, next) => {

  const token = req.cookies.tokenLogin;

  if (!token){
    return res.status(401).json({error: 'Acceso Denegado. No se ha encontrado el token de autenticación'});
  }

  try {
    const datosToken = jwt.verify(token, jwt_secreta);
    req.usuario = datosToken;
    next();

  } catch (error) {
    res.status(401).json({error: 'Token inválido o expirado.'});
  }
}


// RUTAS

router.post('/login', login);

router.post('/register', register);

router.post('/logout', verificarLogin, (req, res) => {
  res.clearCookie('tokenLogin').json({mensaje: "Sesión cerrada correctamente. Token eliminado."});
  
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

