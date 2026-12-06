const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const {
  buscarUsuarioPorEmail,
  buscarUsuarioPorNombreUsuario,
  crearUsuario
} = require('../queries/user.queries');

const salt = 10;
const nombre_cookie = 'nebripop_token'; // ESTO DEBE SER VARIABLE DE ENTORNO
const jwt_secreta = 'contraseñasupersecret'; // ESTO DEBE SER VARIABLE DE ENTORNO

function cookieOptionsJWT(){
  return{
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000, // 1 dia 
    path: '/'
  }
}

function signAndAttachToken(res, user) {
  const payload = {
    sub: user.usuario_id,
    email: user.email,
    nombre_usuario: user.nombre_usuario,
    rol: user.rol
  };

  const token = jwt.sign(payload, jwt_secreta, {
    expiresIn: '1d'
  });

  res.cookie(nombre_cookie, token, cookieOptionsJWT());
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
    //HASTA AQUI VALIDAMOS EN EL FRONT

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = nombre_usuario.trim().toLowerCase();

    const emailExists = await buscarUsuarioPorEmail(normalizedEmail);
    if (emailExists) {
      return res.status(409).json({
        ok: false,
        mensaje: 'El correo electrónico ya está registrado.'
      });
    }

    const userExists = await buscarUsuarioPorNombreUsuario(normalizedName);
    if (userExists) {
      return res.status(409).json({
        ok: false,
        mensaje: 'El nombre de usuario ya está en uso.'
      });
    }

    const hash = await bcrypt.hash(password, salt);

    const newUser = await crearUsuario({
      email: normalizedEmail,
      nombre_usuario: normalizedName,
      hash
    });

    signAndAttachToken(res, newUser);

    return res.status(201).json({
      ok: true,
      mensaje: 'Usuario registrado correctamente.',
      usuario: newUser
    });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // ESTO SE PUEDE VALIDAR DESDE EL FRONT EN EL FORMULARIO
    if (!email || !password) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Debes indicar email y password.'
      });
    }
    // HASTA AQUI LA VALIDACION

    const user = await buscarUsuarioPorEmail(email, true);

    if (!user || !user.hash) {
      return res.status(401).json({
        ok: false,
        mensaje: 'Credenciales inválidas.'
      });
    }

    const passwordOk = await bcrypt.compare(password, user.hash);
    if (!passwordOk) {
      return res.status(401).json({
        ok: false,
        mensaje: 'Credenciales inválidas.'
      });
    }

    signAndAttachToken(res, user);

    const { hash, ...usuarioSeguro } = user.toJSON ? user.toJSON() : user;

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