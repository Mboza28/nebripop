const jwt = require('jsonwebtoken');

const nombre_cookie = 'nebripop_token';
const jwt_secreta = 'contraseñasupersecret'

function extraerTokenDesdeCookies(req) {
  if (req.cookies && req.cookies[nombre_cookie]) {
    return req.cookies[nombre_cookie];
  }

  const cabeceraCookie = req.headers && req.headers.cookie;
  if (!cabeceraCookie) return null;

  const partes = cabeceraCookie.split(';');
  for (const parte of partes) {
    const [clave, ...resto] = parte.trim().split('=');
    if (clave === nombre_cookie) {
      return decodeURIComponent(resto.join('='));
    }
  }

  return null;
}

function verificarToken(req, res, next) {
  try {
    const token = extraerTokenDesdeCookies(req);

    if (!token) {
      return res.status(401).json({
        ok: false,
        mensaje: 'No autenticado: falta el token de sesión.'
      });
    }

    const payload = jwt.verify(token, jwt_secreta);

    req.usuario = {
      usuario_id: payload.sub,
      email: payload.email,
      nombre_usuario: payload.nombre_usuario,
      rol: payload.rol
    };

    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        ok: false,
        mensaje: 'La sesión ha expirado. Inicia sesión de nuevo.',
      });
    }

    if (error.name === 'JsonWebTokenError' || error.name === 'NotBeforeError') {
      return res.status(401).json({
        ok: false,
        mensaje: 'Token de sesión inválido.',
      });
    }

    return next(error);
  }
}

function autorizarRoles(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({
        ok: false,
        mensaje: 'No autenticado.',
      });
    }

    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        ok: false,
        mensaje: 'No tienes permisos para realizar esta acción.',
      });
    }

    return next();
  };
}

module.exports = {
  verificarToken,
  autorizarRoles,
};