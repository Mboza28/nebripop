const jwt = require('jsonwebtoken');
const { Usuario } = require('../models/asociaciones')
const cookie_name = 'nebripop_token';
const secret_jwt = 'contraseñasupersecret';

function removeCookie(res) {
  res.clearCookie(cookie_name, { path: '/' });
}

function extractTokenFromCookies(req) {
  if (req.cookies && req.cookies[cookie_name]) {
    return req.cookies[cookie_name];
  }

  const cookieHeader = req.headers && req.headers.cookie;
  if (!cookieHeader) return null;

  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const [key, ...rest] = part.trim().split('=');
    if (key === cookie_name) {
      return decodeURIComponent(rest.join('='));
    }
  }

  return null;
}

async function verifyToken(req, res, next) {
  try {
    const token = extractTokenFromCookies(req);

    if (!token) {
      return res.status(401).json({
        ok: false,
        mensaje: 'No autenticado: falta el token de sesion.'
      });
    }

    const payload = jwt.verify(token, secret_jwt);

    const user = await Usuario.findByPk(payload.sub, {
      attributes: ['usuario_id', 'email', 'nombre_usuario', 'rol', 'estado']
    })

    if (!user) {
      removeCookie(res);
      return res.status(401).json({
        ok: false,
        mensaje: 'La cuenta ya no existe.'
      });
    }

    if(user.estado !== 'activo'){
      removeCookie(res);
      return res.status(403).json({
        ok: false,
        mensaje: 'Tu cuenta esta suspendida o inactiva. Contacta con soporte.'
      })
    }

    req.usuario = {
      usuario_id: user.usuario_id,
      email: user.email,
      nombre_usuario: user.nombre_usuario,
      rol: user.rol
    };

    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        ok: false,
        mensaje: 'La sesion ha expirado. Inicia sesion de nuevo.'
      });
    }

    if (error.name === 'JsonWebTokenError' || error.name === 'NotBeforeError') {
      return res.status(401).json({
        ok: false,
        mensaje: 'Token de sesion invalido.'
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
        mensaje: 'No tienes permisos para realizar esta accion.'
      });
    }

    return next();
  };
}

module.exports = {
  verifyToken,
  authRol
};