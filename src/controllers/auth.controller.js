const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const {
  buscarUsuarioPorEmail,
  buscarUsuarioPorNombreUsuario,
  crearUsuario,
  actualizarHashUsuario,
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
};

async function register(req, res, next) {
  try {
    const { email, userName, password } = req.body || {};

    if (!email || !userName || !password) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Debes indicar email, nombre de usuario y password.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        ok: false,
        mensaje: 'La contraseña debe tener al menos 8 caracteres.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = userName.trim().toLowerCase();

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
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Debes indicar email y password.'
      });
    }

    const user = await buscarUsuarioPorEmail(email, true);

    if (!user || !user.hash) {
      return res.status(401).json({
        ok: false,
        mensaje: 'Credenciales invalidas.'
      });
    }

    if(user.estado !== 'activo'){
      return res.status(403).json({
        ok: false,
        mensaje: "La cuenta esta inactiva o suspendida. Contacta con soporte."
      })
    }

    const passwordOk = await bcrypt.compare(password, user.hash);
    if (!passwordOk) {
      return res.status(401).json({
        ok: false,
        mensaje: 'Credenciales invalidas.'
      });
    }

    signAndAttachToken(res, user);

    const { hash, ...usuarioSeguro } = user.toJSON ? user.toJSON() : user;

    return res.status(200).json({
      ok: true,
      mensaje: 'Inicio de sesion correcto.',
      usuario: usuarioSeguro
    });
  } catch (error) {
    return next(error);
  }
}

async function logout(req, res, next) {
  try{

    res.clearCookie('nebripop_token', {path: '/'})
    return res.status(200).json({
      ok:true, 
      mensaje: "Sesión cerrada correctamente. Token eliminado." 
    });

  } catch (error) {
    return next(error);
  }
}

async function forgotPassword(req, res, next){
  try {
    const { email } = req.body || {};

    if(!email) {
      return res.status(400).json({
        ok: false,
        mensaje: "Email obligatorio" 
      });
    }

    const user = await buscarUsuarioPorEmail(email);

    if(!user) {
      return res.status(200).json({
        ok: true, 
        mensaje: "Si el correo esta registrado, recibiras un enlace"
      });
    }

    const temporalToken = jwt.sign({ email: user.email}, jwt_secreta, {expiresIn: '10m'})
    //Hacer el token de un sólo uso y firmarlo con una clave secreta distinta del token de sesion

    const urlRecoverPassword = `${process.env.Frontend_URL}/reset-password/${temporalToken}`

    //Habria que enviar un email al usuario con el link y el token con expiracion de 10 minutos (JTI)

    return res.status(200).json({
      ok: true, 
      mensaje:'Si el correo esta registrado, recibiras un enlace'
    })

  } catch (error) {
    return next(error);
  }
}

async function resetPassword(req, res, next){

  try {

    const { token, newPassword } = req.body || {};

    if(!token || !newPassword) {
      return res.status(400).json({
        ok: false, 
        mensaje: "Token y nueva contraseña son obligatorios"
      });
    }

    if(newPassword.length < 8) {
      return res.status(400).json({
        ok: false, 
        mensaje: 'La contraseña debe tener al menos 8 caracteres'
      });
    }  

    let userDecoded;

    try{
      userDecoded = jwt.verify(token, jwt_secreta);
    } catch (error) {
      return res.status(400).json({
        ok:false, 
        mensaje: 'Token invalido'
      });
    }
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    const user = await buscarUsuarioPorEmail(userDecoded.email);

    if(!user){
      return res.status(400).json({
        ok:false, 
        mensaje: 'No existe el usuario'
      });
    }

    const updateAnswer = await actualizarHashUsuario(user.usuario_id, hashedPassword);

    if(!updateAnswer) return res.status(500).json({
      ok: false, 
      mensaje: "No se pudo actualizar la contraseña"
    })

    signAndAttachToken(res, user)

    return res.status(200).json({
      ok: true, 
      mensaje: "Contraseña actualizada"
    });

  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  forgotPassword,
  resetPassword,
  logout
};