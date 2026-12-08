const {
    Notificacion,
    TIPOS_NOTIFICACION
} = require('../models/asociaciones');

const LIMITE_POR_DEFECTO = 20;
const LIMITE_MAXIMO = 100;

function normalizarPaginacion({ page, limit } = {}) {
    const pagina = Number.parseInt(page, 10);
    const limite = Number.parseInt(limit, 10);

    const paginaValida = Number.isInteger(pagina) && pagina > 0 ? pagina : 1;
    const limiteValido = Number.isInteger(limite) && limite > 0
        ? Math.min(limite, LIMITE_MAXIMO)
        : LIMITE_POR_DEFECTO;

    return {
        pagina: paginaValida,
        limite: limiteValido,
        offset: (paginaValida - 1) * limiteValido
    };
}

async function listarNotificaciones(usuarioId, { page, limit, leido, tipo } = {}) {
    if (!usuarioId) {
        return {
            notifications: [],
            total: 0,
            page: 1,
            limit: LIMITE_POR_DEFECTO,
            totalPages: 0
        };
    }

    const { pagina, limite, offset } = normalizarPaginacion({ page, limit });

    const where = { usuario_id: usuarioId };

    if (typeof leido === 'boolean') {
        where.leido = leido;
    }

    if (tipo) {
        where.tipo = tipo;
    }

    const { rows, count } = await Notificacion.findAndCountAll({
        where,
        order: [['creada_en', 'DESC']],
        limit: limite,
        offset
    });

    return {
        notifications: rows,
        total: count,
        page: pagina,
        limit: limite,
        totalPages: count === 0 ? 0 : Math.ceil(count / limite)
    };
}

async function contarNotificacionesNoLeidas(usuarioId) {
    if (!usuarioId) return 0;

    return Notificacion.count({
        where: {
            usuario_id: usuarioId,
            leido: false
        }
    });
}

async function buscarNotificacion(usuarioId, notificacionId) {
    if (!usuarioId || !notificacionId) return null;

    return Notificacion.findOne({
        where: {
            notificacion_id: notificacionId,
            usuario_id: usuarioId
        }
    });
}

async function marcarNotificacionLeida(usuarioId, notificacionId) {
    const notificacion = await buscarNotificacion(usuarioId, notificacionId);

    if (!notificacion) {
        return { encontrada: false, notificacion: null };
    }

    if (!notificacion.leido) {
        notificacion.leido = true;
        notificacion.leida_en = new Date();
        await notificacion.save();
    }

    return { encontrada: true, notificacion };
}

async function marcarTodasNotificacionesLeidas(usuarioId) {
    if (!usuarioId) return 0;

    const [actualizadas] = await Notificacion.update(
        {
            leido: true,
            leida_en: new Date()
        },
        {
            where: {
                usuario_id: usuarioId,
                leido: false
            }
        }
    );

    return actualizadas;
}

async function eliminarNotificacion(usuarioId, notificacionId) {
    if (!usuarioId || !notificacionId) return 0;

    return Notificacion.destroy({
        where: {
            notificacion_id: notificacionId,
            usuario_id: usuarioId
        }
    });
}

// Helper reutilizable para que otros flujos (chat, transacciones, valoraciones...)
// puedan generar notificaciones sin repetir la lógica de creación.
async function crearNotificacion({
    usuarioId,
    tipo,
    contenido,
    titulo = null,
    referenciaId = null,
    url = null,
    transaction = null
}) {
    if (!usuarioId || !tipo || !contenido) return null;

    return Notificacion.create(
        {
            usuario_id: usuarioId,
            tipo,
            titulo,
            contenido,
            referencia_id: referenciaId,
            url
        },
        transaction ? { transaction } : undefined
    );
}

module.exports = {
    TIPOS_NOTIFICACION,
    listarNotificaciones,
    contarNotificacionesNoLeidas,
    buscarNotificacion,
    marcarNotificacionLeida,
    marcarTodasNotificacionesLeidas,
    eliminarNotificacion,
    crearNotificacion
};
