const jwt = require('jsonwebtoken');

const cookie_name = 'nebripop_token';
const secret_jwt = 'contraseñasupersecret';

function extractTokenFromCookies(req) {
  if (req.cookies && req.cookies[cookie_name]) {
    return req.cookies[cookie_name];
  }

  const cookieHeader = req.headers && req.headers.cookie;
  if (!cabeceraCookie) return null;

  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const [key, ...rest] = part.trim().split('=');
    if (key === cookie_name) {
      return decodeURIComponent(rest.join('='));
    }
  }

  return null;
}

function verifyToken(req, res, next) {
  try {
    const token = extractTokenFromCookies(req);

    if (!token) {
      return res.status(401).json({
        ok: false,
        mensaje: 'No autenticado: falta el token de sesión.'
      });
    }

    const payload = jwt.verify(token, secret_jwt);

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
        mensaje: 'La sesión ha expirado. Inicia sesión de nuevo.'
      });
    }

    if (error.name === 'JsonWebTokenError' || error.name === 'NotBeforeError') {
      return res.status(401).json({
        ok: false,
        mensaje: 'Token de sesión inválido.'
      });
    }

    return next(error);
  }
}

function authRol(...allowedRoles) {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({
        ok: false,
        mensaje: 'No autenticado.'
      });
    }

    if (!allowedRoles.includes(req.usuario.rol)) {
      return res.status(403).json({
        ok: false,
        mensaje: 'No tienes permisos para realizar esta acción.'
      });
    }

    return next();
  };
}

module.exports = {
  verifyToken,
  authRol
};