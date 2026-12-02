const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const {
  buscarUsuarioPorEmail,
  buscarUsuarioPorNombreUsuario,
  crearUsuario
} = require('../queries/usuario.queries');

const salt = 10;
const nombre_cookie = 'nebripop_token';
const jwt_secreta = 'clavesupersecret';

function opcionesCookieJWT(){
  return{
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000, // 1 dia 
    path: '/'
  }
}

function firmarYAdjuntarToken(res, usuario) {
  const payload = {
    sub: usuario.usuario_id,
    email: usuario.email,
    nombre_usuario: usuario.nombre_usuario,
    rol: usuario.rol
  };

  const token = jwt.sign(payload, jwt_secreta, {
    expiresIn: '1d'
  });

  res.cookie(nombre_cookie, token, opcionesCookieJWT());
  return token;
}

async function register(req, res, next) {
  try {
    const { email, nombre_usuario, password } = req.body;
    // ESTO SE PUEDE VALIDAR DESDE EL FRONT CON REQUIRE EN LOS CAMPOS DEL FORM
    if (!email || !nombre_usuario || !password) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Debes indicar email, nombre_usuario y password.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        ok: false,
        mensaje: 'La contraseña debe tener al menos 8 caracteres.'
      });
    }

    const emailNormalizado = email.trim().toLowerCase();
    const nombreNormalizado = nombre_usuario.trim().toLowerCase();

    const existeEmail = await buscarUsuarioPorEmail(emailNormalizado);
    if (existeEmail) {
      return res.status(409).json({
        ok: false,
        mensaje: 'El correo electrónico ya está registrado.'
      });
    }

    const existeUsuario = await buscarUsuarioPorNombreUsuario(nombreNormalizado);
    if (existeUsuario) {
      return res.status(409).json({
        ok: false,
        mensaje: 'El nombre de usuario ya está en uso.'
      });
    }

    const hash = await bcrypt.hash(password, salt);

    const nuevoUsuario = await crearUsuario({
      email: emailNormalizado,
      nombre_usuario: nombreNormalizado,
      hash
    });

    firmarYAdjuntarToken(res, nuevoUsuario);

    return res.status(201).json({
      ok: true,
      mensaje: 'Usuario registrado correctamente.',
      usuario: nuevoUsuario
    });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Debes indicar email y password.'
      });
    }

    const usuario = await buscarUsuarioPorEmail(email, true);

    if (!usuario || !usuario.hash) {
      return res.status(401).json({
        ok: false,
        mensaje: 'Credenciales inválidas.'
      });
    }

    const passwordValida = await bcrypt.compare(password, usuario.hash);
    if (!passwordValida) {
      return res.status(401).json({
        ok: false,
        mensaje: 'Credenciales inválidas.'
      });
    }

    firmarYAdjuntarToken(res, usuario);

    const { hash, ...usuarioSeguro } = usuario.toJSON ? usuario.toJSON() : usuario;

    return res.status(200).json({
      ok: true,
      mensaje: 'Inicio de sesión correcto.',
      usuario: usuarioSeguro
    });
  } catch (error) {
    return next(error);
  }
}

async function resetPassword(req, res, next){
  try {
    const { email } = req.body;

    if(!email) return null;

  } catch (error) {
    
  }
}

module.exports = {
  register,
  login,
};