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
    const { email } = req.body;

    if(!email) return res.status(400).json({error: "Email obligatorio" });

    const user = await buscarUsuarioPorEmail(email);

    if(!user) return res.status(404).json({error: "Usuario no encontrado"});

    const temporalToken = jwt.sign({ email: user.email}, jwt_palabra_secreta, {expiresIn: '10m'})

    const urlRecoverPassword = `${process.env.Frontend_URL}/reset-password/${temporalToken}`

    console.log(urlRecoverPassword)

    res.json({message:'Se ha enviadoun correo con instrucciones para restablecer la contraseña'})

  } catch (error) {

    res.status(500).json({error: "Error de la solicitud"})
    
  }
}

async function resetPassword(req, res){

  try {

    const { token, newPassword } = req.body;

    if(!token || !newPassword) return res.status(400).json({error: "Token y nueva contraseña son obligatorios"});

    const userDecoded = jwt.verify(token, jwt_palabra_secreta);

    const saltRounds = 20;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    await actualizarPasswordUsuario(userDecoded.email, hashedPassword);

    res.json({message: "Contraseña actualizada"});

  } catch (error) {

    error.name === 'TokenExpiredError' ? res.status(400).json({error: "Token expirado"}) : res.status(500).json({error: "Error al restablecer la contraseña"})

  }

}

async function updatePasswordInDatabase(email, hashedPassword) {

  const query = 'UPDATE usuarios SET hash = ? WHERE email = ?';

  try{

    const [answer] = await db.query(query, [hashedPassword, email]);
    return answer;
  } catch (error) {
    console.error('Error al actualizar la contraseña en la base de datos:', error);
    throw error;
  }

}

module.exports = {
  register,
  login,
  forgotPassword,
  resetPassword,
  logout
};