const {
    TIPOS_NOTIFICACION,
    listarNotificaciones,
    contarNotificacionesNoLeidas,
    marcarNotificacionLeida,
    marcarTodasNotificacionesLeidas,
    eliminarNotificacion
} = require('../queries/notification.queries');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function parsearBooleano(valor) {
    if (valor === undefined) return undefined;
    if (valor === true || valor === 'true') return true;
    if (valor === false || valor === 'false') return false;
    return null;
}

async function showNotifications(req, res, next) {
    try {
        const usuarioId = req.usuario.usuario_id;
        const { page, limit, leido, tipo } = req.query;

        const filtroLeido = parsearBooleano(leido);

        if (filtroLeido === null) {
            return res.status(400).json({
                ok: false,
                mensaje: 'El parámetro "leido" debe ser true o false.'
            });
        }

        if (tipo !== undefined && !TIPOS_NOTIFICACION.includes(tipo)) {
            return res.status(400).json({
                ok: false,
                mensaje: `Tipo de notificación no válido. Valores permitidos: ${TIPOS_NOTIFICACION.join(', ')}.`
            });
        }

        const resultado = await listarNotificaciones(usuarioId, {
            page,
            limit,
            leido: filtroLeido,
            tipo
        });

        const unreadCount = await contarNotificacionesNoLeidas(usuarioId);

        return res.status(200).json({
            ok: true,
            ...resultado,
            unreadCount
        });
    } catch (error) {
        return next(error);
    }
}

async function showUnreadCount(req, res, next) {
    try {
        const unreadCount = await contarNotificacionesNoLeidas(req.usuario.usuario_id);

        return res.status(200).json({
            ok: true,
            unreadCount
        });
    } catch (error) {
        return next(error);
    }
}

async function markAsRead(req, res, next) {
    try {
        const { id } = req.params;

        if (!UUID_REGEX.test(id)) {
            return res.status(400).json({
                ok: false,
                mensaje: 'El ID de notificación no es válido.'
            });
        }

        const { encontrada, notificacion } = await marcarNotificacionLeida(
            req.usuario.usuario_id,
            id
        );

        if (!encontrada) {
            return res.status(404).json({
                ok: false,
                mensaje: 'Notificación no encontrada.'
            });
        }

        return res.status(200).json({
            ok: true,
            mensaje: 'Notificación marcada como leída.',
            notification: notificacion
        });
    } catch (error) {
        return next(error);
    }
}

async function markAllAsRead(req, res, next) {
    try {
        const actualizadas = await marcarTodasNotificacionesLeidas(req.usuario.usuario_id);

        return res.status(200).json({
            ok: true,
            mensaje: actualizadas === 0
                ? 'No había notificaciones pendientes.'
                : 'Todas las notificaciones se han marcado como leídas.',
            actualizadas
        });
    } catch (error) {
        return next(error);
    }
}

async function removeNotification(req, res, next) {
    try {
        const { id } = req.params;

        if (!UUID_REGEX.test(id)) {
            return res.status(400).json({
                ok: false,
                mensaje: 'El ID de notificación no es válido.'
            });
        }

        const eliminadas = await eliminarNotificacion(req.usuario.usuario_id, id);

        if (eliminadas === 0) {
            return res.status(404).json({
                ok: false,
                mensaje: 'Notificación no encontrada.'
            });
        }

        return res.status(200).json({
            ok: true,
            mensaje: 'Notificación eliminada correctamente.'
        });
    } catch (error) {
        return next(error);
    }
}

module.exports = {
    showNotifications,
    showUnreadCount,
    markAsRead,
    markAllAsRead,
    removeNotification
};
