const {
  buscarPuntosEncuentro, 
  buscarPuntoEncuentroPorId,
  crearPuntoEncuentro, 
  actualizarPuntoEncuentro,
  eliminarPuntoEncuentro
} = require('../queries/meetingpoint.queries');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function showMeetingPoints(req, res, next) {
  try {
    const meetingPoints = await buscarPuntosEncuentro();
    return res.status(200).json({ 
      ok: true, 
      meetingPoints 
    });
  } catch (error) {
    return next(error);
  }
}

async function showMeetingPointById(req, res, next) {
  try {
    const { id } = req.params;

    if (!UUID_REGEX.test(id)) {
      return res.status(400).json({ 
        ok: false,
        mensaje: 'El ID es incorrecto.' 
      });
    }

    const meetingPoint = await buscarPuntoEncuentroPorId(id);
    if (!meetingPoint) {
      return res.status(404).json({ 
        ok: false, 
        mensaje: 'El punto de encuentro no existe.' 
      });
    }

    return res.status(200).json({ 
      ok: true,
      meetingPoint 
    });
  } catch (error) {
    return next(error);
  }
}

async function createMeetingPoint(req, res, next) {
  try {
    const { nombre, direccion, latitud, longitud } = req.body;

    if (!nombre || !direccion) {
      return res.status(400).json({
        ok: false,
        mensaje: 'El nombre y la dirección son obligatorios.'
      });
    }

    if (
      latitud !== undefined && latitud !== null &&
      (Number.isNaN(Number(latitud)) || Number(latitud) < -90 || Number(latitud) > 90)
    ) {
      return res.status(400).json({ 
        ok: false, 
        mensaje: 'La latitud no es válida (entre -90 y 90).' 
      });
    }

    if (
      longitud !== undefined && longitud !== null &&
      (Number.isNaN(Number(longitud)) || Number(longitud) < -180 || Number(longitud) > 180)
    ) {
      return res.status(400).json({ 
        ok: false, 
        mensaje: 'La longitud no es válida (entre -180 y 180).' 
      });
    }

    const meetingPoint = await crearPuntoEncuentro({
      nombre,
      direccion,
      latitud: latitud ?? null,
      longitud: longitud ?? null
    });

    return res.status(201).json({
      ok: true,
      mensaje: 'Punto de encuentro creado correctamente.',
      meetingPoint
    });
  } catch (error) {
    return next(error);
  }
}

async function updateMeetingPoint(req, res, next) {
  try {
    const { id } = req.params;

    if (!UUID_REGEX.test(id)) {
      return res.status(400).json({ 
        ok: false, 
        mensaje: 'El ID es incorrecto.' 
      });
    }

    const meetingPoint = await buscarPuntoEncuentroPorId(id);
    if (!meetingPoint) {
      return res.status(404).json({ 
        ok: false, 
        mensaje: 'El punto de encuentro no existe.' 
      });
    }

    const { nombre, direccion, latitud, longitud } = req.body;
    const datos = {};

    if (nombre !== undefined) {
      if (typeof nombre !== 'string' || !nombre.trim()) {
        return res.status(400).json({ 
          ok: false, 
          mensaje: 'El nombre no es válido.' 
        });
      }
      datos.nombre = nombre.trim();
    }

    if (direccion !== undefined) {
      if (typeof direccion !== 'string' || !direccion.trim()) {
        return res.status(400).json({ 
          ok: false, 
          mensaje: 'La dirección no es válida.' 
        });
      }
      datos.direccion = direccion.trim();
    }

    if (latitud !== undefined) {
      if (latitud === null) {
        datos.latitud = null;
      } else if (Number.isNaN(Number(latitud)) || Number(latitud) < -90 || Number(latitud) > 90) {
        return res.status(400).json({ 
          ok: false, 
          mensaje: 'La latitud no es válida (entre -90 y 90).' 
        });
      } else {
        datos.latitud = latitud;
      }
    }

    if (longitud !== undefined) {
      if (longitud === null) {
        datos.longitud = null;
      } else if (Number.isNaN(Number(longitud)) || Number(longitud) < -180 || Number(longitud) > 180) {
        return res.status(400).json({ 
          ok: false, 
          mensaje: 'La longitud no es válida (entre -180 y 180).' 
        });
      } else {
        datos.longitud = longitud;
      }
    }

    if (Object.keys(datos).length === 0) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Debes enviar al menos un campo para actualizar (nombre, direccion, latitud o longitud).'
      });
    }

    const actualizado = await actualizarPuntoEncuentro(id, datos);

    return res.status(200).json({
      ok: true,
      mensaje: 'Punto de encuentro actualizado correctamente.',
      meetingPoint: actualizado
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteMeetingPoint(req, res, next) {
  try {
    const { id } = req.params;

    if (!UUID_REGEX.test(id)) {
      return res.status(400).json({ 
        ok: false, 
        mensaje: 'El ID es incorrecto.' 
      });
    }

    const meetingPoint = await buscarPuntoEncuentroPorId(id);
    if (!meetingPoint) {
      return res.status(404).json({ 
        ok: false, 
        mensaje: 'El punto de encuentro no existe.' 
      });
    }

    await eliminarPuntoEncuentro(id);

    return res.status(200).json({
      ok: true,
      mensaje: 'Punto de encuentro eliminado correctamente.'
    });
  } catch (error) {
    return next(error);
  }
}


module.exports = {
  showMeetingPoints,
  showMeetingPointById,
  createMeetingPoint,
  updateMeetingPoint,
  deleteMeetingPoint
};