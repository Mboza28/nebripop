const {
    Notificacion,
    TIPOS_NOTIFICACION
} = require('../models/asociaciones');

const LIMITE_POR_DEFECTO = 20;
const LIMITE_MAXIMO = 100;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const LONGITUD_MAXIMA = {
    titulo: 120,
    contenido: 500,
    url: 500
};

function errorValidacion(mensaje) {
    const error = new Error(mensaje);
    error.status = 400;
    return error;
}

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

function normalizarBooleano(valor) {
    if (valor === undefined) return undefined;
    if (valor === true || valor === 'true') return true;
    if (valor === false || valor === 'false') return false;
    return null;
}

function validarTipo(tipo) {
    if (!TIPOS_NOTIFICACION.includes(tipo)) {
        throw errorValidacion(
            `Tipo de notificación no válido. Valores permitidos: ${TIPOS_NOTIFICACION.join(', ')}.`
        );
    }
}

function normalizarTexto(valor, campo, { obligatorio = false } = {}) {
    if (valor === undefined || valor === null) {
        if (obligatorio) {
            throw errorValidacion(`El campo "${campo}" es obligatorio.`);
        }
        return null;
    }

    if (typeof valor !== 'string') {
        throw errorValidacion(`El campo "${campo}" debe ser texto.`);
    }

    const limpio = valor.trim();

    if (!limpio) {
        if (obligatorio) {
            throw errorValidacion(`El campo "${campo}" no puede estar vacío.`);
        }
        return null;
    }

    const limite = LONGITUD_MAXIMA[campo];
    if (limite && limpio.length > limite) {
        throw errorValidacion(`El campo "${campo}" no puede superar los ${limite} caracteres.`);
    }

    return limpio;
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

    const filtroLeido = normalizarBooleano(leido);

    if (filtroLeido === null) {
        throw errorValidacion('El filtro "leido" debe ser true o false.');
    }

    if (tipo !== undefined && tipo !== null) {
        validarTipo(tipo);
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
    if (!usuarioId || !notificacionId) return null;

    return Notificacion.findOne({
        where: {
            notificacion_id: notificacionId,
            usuario_id: usuarioId
        }
    });
}

async function marcarNotificacionLeida(usuarioId, notificacionId) {
    if (!usuarioId || !notificacionId) {
        throw errorValidacion('usuarioId y notificacionId son obligatorios.');
    }

    if (!UUID_REGEX.test(notificacionId)) {
        throw errorValidacion('El ID de la notificación no es válido.');
    }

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

async function crearNotificacion({
    usuarioId,
    tipo,
    contenido,
    titulo = null,
    referenciaId = null,
    url = null,
    transaction = null
}) {

    if (!usuarioId) {
        throw errorValidacion('usuarioId es obligatorio.');
    }

    if (typeof usuarioId !== 'string' || !UUID_REGEX.test(usuarioId)) {
        throw errorValidacion('El usuarioId no es un UUID válido.');
    }

    validarTipo(tipo);

    const contenidoNormalizado = normalizarTexto(contenido, 'contenido', { obligatorio: true });
    const tituloNormalizado = normalizarTexto(titulo, 'titulo');
    const urlNormalizada = normalizarTexto(url, 'url');

    let referenciaNormalizada = null;

    if (referenciaId !== undefined && referenciaId !== null) {
        if (typeof referenciaId !== 'string' || !UUID_REGEX.test(referenciaId)) {
            throw errorValidacion('referenciaId no es un UUID válido.');
        }
        referenciaNormalizada = referenciaId;
    }

    return Notificacion.create(
        {
            usuario_id: usuarioId,
            tipo,
            titulo: tituloNormalizado,
            contenido: contenidoNormalizado,
            referencia_id: referenciaNormalizada,
            url: urlNormalizada,
            leido: false
        },
        transaction ? { transaction } : undefined
    );

    /*if (!usuarioId || !tipo || !contenido) return null;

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
    );*/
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
