const { Producto, Transaccion, PuntoEncuentro, Valoracion } = require('../models/asociaciones');
const {
  createBarter,
  buscarTransaccionPorId,
  asignarPuntoEncuentroATransaccion,
  verTransacciones,
  verDetallesTransaccion,
  createInvoice,
  createPurchase
} = require('../queries/transactions.queries');

const { crearProducto } = require("../queries/product.queries");

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;


async function startPurchase(req, res, next) {
  try {

    const comprador_id = req.usuario.usuario_id;
    const { producto_id } = req.body || {};
    const { comprador_id: compradorBody, vendedor_id: vendedorBody } = req.body;


    if (!producto_id) { return res.status(400).json({ ok: false, mensaje: "No se ha podido obtener la id del producto." }) };

    const producto = await Producto.findByPk(producto_id);

    if (!producto) { return res.status(400).json({ ok: false, mensaje: "No se ha podido encontrar el producto" }) };

    // Verificar si el comprador o vendedor que viene del body son los mismos antes de empezar una compra.
    if ((compradorBody && compradorBody !== comprador_id) ||
      (vendedorBody && vendedorBody !== producto.vendedor_id)) {
      return res.status(403).json({ ok: false, mensaje: "Los usuarios no coinciden." });
    }

    if (producto.vendedor_id === comprador_id) { return res.status(400).json({ ok: false, mensaje: "No puedes comprar tu propio producto." }) };

    if (producto.estado_publi !== "activo") { return res.status(400).json({ ok: false, mensaje: "El producto no está disponible." }) }


    const compra = await createPurchase(comprador_id, producto.vendedor_id, producto);

    return res.status(200).json({
      ok: true,
      mensaje: "La compra se ha efectuado con éxito.",
      compra
    })

  } catch (error) {
    return next(error);
  }
}


//SIMULACIÓN DE PAGO
async function confirmPurchase(req, res, next) {
  try {
    const transaccion_id = req.params.id;

    const transaccion = await Transaccion.findByPk(transaccion_id);

    if (!transaccion) { return res.status(400).json({ ok: false, mensaje: "No se ha podido encontrar la trasnaccion." }) };

    if (transaccion.comprador_id !== req.usuario.usuario_id) {
      return res.status(400).json({ ok: false, mensaje: "Esta compra no es tuya." })
    }

    const producto = await Producto.findByPk(transaccion.producto_id);

    if (!producto) {
      return res.status(404).json({
        ok: false,
        mensaje: "No se ha podido encontrar el producto."
      })
    }

    const pago = Number(req.body.pago); //Aseguramos que sea un número

    if (!Number.isFinite(pago)) { return res.status(400).json({ ok: false, mensaje: "Importe no válido" }) }; //Verificamos si no es un string o cualquier otra cosa que no sea un número.

    if (pago < Number(producto.precio)) { return res.status(400).json({ ok: false, mensaje: "Saldo insuficiente." }) }

    //No puedes finalizar la compra como un trueque

    if (transaccion.tipo != "compra") { return res.status(400).json({ ok: false, mensaje: "No puedes finizalizar una compra como trueque" }) };

    const [vendido] = await Producto.update(
      { estado_publi: "vendido" },
      { where: { producto_id: producto.producto_id, estado_publi: "activo" } }
    )

    if (vendido === 0) { return res.status(404).json({ ok: false, mensaje: "El producto ya no está disponible." }) }


    const [cerrada] = await Transaccion.update(
      { estado: "completada" },
      { where: { transaccion_id: transaccion_id, estado: "pendiente" } }
    )

    if (cerrada === 0) { return res.status(404).json({ ok: false, mensaje: "No se ha podido cerrar la transacción." }) };

    //Se recupera porque la transaccion que vive en la memoria no ha sido actualizada, asi que le pasamos la modificada de la base de datos.
    const transaccionActualizada = await Transaccion.findByPk(transaccion_id);

    res.status(200).json({ ok: true, mensaje: "La transacción se ha realizado con éxito.", transaccion: transaccionActualizada });


  } catch (error) {
    return next(error)
  }
}


async function rejectPurchase(req, res, next) {
  try {

    const transaccion_id = req.params.id;

    const transaccion = await Transaccion.findByPk(transaccion_id);

    if (!transaccion) { return res.status(400).json({ ok: false, mensaje: "La transacción no existe." }) }

    if (transaccion.tipo !== "compra") { return res.status(400).json({ ok: false, mensaje: "No puedes rechazar un trueque como compra." }) }

    //Sólo se puede cancelar si es el comprador quién rechaza la transacción.
    const [cancelada] = await Transaccion.update(
      { estado: "cancelada" },
      { where: { transaccion_id: transaccion_id, comprador_id: req.usuario.usuario_id, estado: "pendiente" } }
    )

    if (cancelada === 0) { return res.status(400).json({ ok: false, mensaje: "No se puede cancelar la transacción." }) }

    return res.status(200).json({ ok: true, mensaje: "La transacción se ha cancelado correctamente." })

  } catch (error) {
    return next(error);
  }
}

async function startBarterOffer(req, res, next) {
  try {
    const { producto } = req.body || {};

    if (!producto) { return res.status(400).json({ ok: false, mensaje: "No se ha encontrado el producto." }) }

    const productoTrueque = await crearProducto({
      ...producto,
      vendedor_id: req.usuario.usuario_id
    });


    return res.status(201).json({ ok: true, mensaje: "Se ha subido el producto a intercambiar correctamente.", productoTrueque })


  } catch (error) {
    return next(error);
  }
}

async function createBarterOffer(req, res, next) {
  try {

    //Persona que va a hacer el trueque.
    const comprador_id = req.usuario.usuario_id;

    //El producto que le ofrecerá a la persona.
    const { producto_trueque_id } = req.body;

    //El producto que está en venta.
    const { producto_id } = req.body;


    // ¿Llegaron los ids?
    if (!producto_id || !producto_trueque_id) {
      return res.status(400).json({
        ok: false,
        mensaje: "No se han recibido los id's de los pruductos."
      })
    }

    //Busca el prodcuto por su ID
    const producto = await Producto.findByPk(producto_id);

    // ¿el producto existe?
    if (!producto) { return res.status(404).json({ ok: false, mensaje: "No se ha encontrado el producto que quieres obtener por el intercambio." }) }

    const productoTrueque = await Producto.findByPk(producto_trueque_id);
    if (!productoTrueque) { return res.status(404).json({ ok: false, mensaje: "No se ha encontrado el producto que quieres ofertar." }) }


    if (productoTrueque.vendedor_id !== comprador_id) {
      return res.status(400).json({ ok: false, mensaje: "No eres el propietario del producto ofrecido" });
    }

    if (producto.vendedor_id == comprador_id) {
      return res.status(400).json({ ok: false, mensaje: "No puedes hacer un trueque contigo mismo." });
    }

    if (!producto.acepta_trueque) {
      return res.status(400).json({ ok: false, mensaje: "Este producto no acepta trueques." });
    }

    if (producto.estado_publi !== "activo" || productoTrueque.estado_publi !== "activo") {
      return res.status(400).json({ ok: false, mensaje: "El producto no está disponible." })
    }

    //Crea un nuevo registro en la base de datos.
    await createBarter(comprador_id, producto.vendedor_id, producto_id, producto_trueque_id);

    return res.status(200).json({
      ok: true,
      mensaje: "Oferta de intercambio enviada."
    })


  } catch (error) {
    return next(error);
  }
}

async function generateInvoice(req, res, next) {
  try {

    const transaccion_id = req.params.id;
    const usuario_id = req.usuario.usuario_id;

    const transaccion = await Transaccion.findByPk(transaccion_id);
    if (!transaccion) {
      return res.status(404).json({ ok: false, mensaje: "La transacción no existe." })
    }

    if (usuario_id != transaccion.comprador_id && usuario_id != transaccion.vendedor_id) {
      return res.status(400).json({ ok: false, mensaje: "No participaste en esta transacción." })
    }

    if (transaccion.estado != "completada") {
      return res.status(400).json({ ok: false, mensaje: "Solo se pueden facturar transacciones completadas. " })
    }

    const factura = await createInvoice(transaccion_id, transaccion.precio_final);

    return res.status(201).json({
      ok: true,
      mensaje: "La factura se ha generado con éxito",
      factura
    })

  } catch (error) {
    return next(error);
  }
}

async function confirmBarterOffer(req, res, next) {
  try {

    //Obtenemos el ID por la url de la oferta.
    const { id } = req.params;

    //Obtengo el registro de la transaccion mediante el ID.
    const transaccion = await Transaccion.findByPk(id);

    if (!transaccion) {
      return res.status(404).json({
        ok: false,
        mensaje: "No se ha encontrado la transaccion."
      })
    }

    //Comprobar si el usuario que está confirmando la petición sea el vendedor del producto
    if (req.usuario.usuario_id != transaccion.vendedor_id) {
      return res.status(403).json({
        ok: false,
        mensaje: "No puedes aceptar este intercambio porque no eres el vendedor."
      })
    }

    //Solo se puede responder a ofertas que siguen pendientes
    if (transaccion.estado !== "pendiente") {
      return res.status(409).json({
        ok: false,
        mensaje: "Esta oferta ya fue respondida."
      })
    }

    //No puedes aceptar un trueque como compra.
    if (transaccion.tipo !== "trueque") {
      return res.status(400).json({ ok: false, mensaje: "No puedes hacer un intercambio para este producto." })
    }

    transaccion.estado = "aceptada";

    await transaccion.save();

    return res.status(200).json({
      ok: true,
      mensaje: "Se ha confirmado el intercambio de manera exitosa."
    })

  } catch (error) {
    return next(error);
  }
}

async function rejectBarterOffer(req, res, next) {
  try {

    const { id } = req.params;
    const transaccion = await Transaccion.findByPk(id);

    if (!transaccion) {
      return res.status(404).json({
        ok: false,
        mensaje: "No se ha encontrado la transaccion."
      })
    }

    if (req.usuario.usuario_id != transaccion.vendedor_id) {
      return res.status(403).json({
        ok: false,
        mensaje: "No puedes rechazar este intercambio porque no eres el vendedor."
      })
    }

    //Solo se puede responder a ofertas que siguen pendientes
    if (transaccion.estado !== "pendiente") {
      return res.status(409).json({
        ok: false,
        mensaje: "Esta oferta ya fue respondida."
      })
    }

    if (transaccion.tipo !== "trueque") {
      return res.status(400).json({ ok: false, mensaje: "No puedes rechazar un trueque como una compra." });
    }

    transaccion.estado = "cancelada";

    await transaccion.save();

    return res.status(200).json({
      ok: true,
      mensaje: "Se ha rechazado el intercambio de manera exitosa."
    })

  } catch (error) {
    return next(error);
  }
}

async function viewTransactions(req, res, next) {
  try {
    const usuario_id = req.usuario.usuario_id;

    if (!usuario_id) {
      return res.status(400).json({
        ok: false,
        mensaje: "No se reconoce el usuario."
      })
    }

    const transacciones = await verTransacciones(usuario_id);

    if (!transacciones || transacciones.length === 0) {
      return res.status(200).json({
        ok: true,
        mensaje: "No se ha encontrado ninguna transaccion en este perfil.",
        transacciones: []
      })
    }

    return res.status(200).json({
      ok: true,
      transacciones
    })
  } catch (error) {
    return next(error);
  }

}

async function viewTransactionsDetails(req, res, next) {
  try {

    const { id } = req.params;

    //El usuario sale del token (verifyToken), no del body
    const usuario_id = req.usuario.usuario_id;

    if (!id) {
      return res.status(400).json({
        ok: false,
        mensaje: "Hubo un error en el id de la transacción."
      })
    }

    const transaccion = await verDetallesTransaccion(id, usuario_id);

    if (!transaccion ||
      (transaccion.comprador_id != req.usuario.usuario_id && transaccion.vendedor_id != req.usuario.usuario_id)) {
      return res.status(404).json({
        ok: false,
        mensaje: "No se ha podido acceder a la transacción."
      })
    }

    return res.status(200).json({
      ok: true,
      transaccion
    })

  } catch (error) {
    return next(error);
  }
}

async function linkMeetingPoint(req, res, next) {
  try {
    const { id } = req.params;
    const { punto_encuentro_id } = req.body || {};
    const usuarioId = req.usuario.usuario_id;

    if (!UUID_REGEX.test(id) || !punto_encuentro_id || !UUID_REGEX.test(punto_encuentro_id)) {
      return res.status(400).json({
        ok: false,
        mensaje: 'El ID de la transacción o del punto de encuentro no es válido.'
      });
    }

    const transaccion = await buscarTransaccionPorId(id);
    if (!transaccion) {
      return res.status(404).json({ ok: false, mensaje: 'La transacción no existe.' });
    }

    const esParticipante =
      transaccion.comprador_id === usuarioId ||
      transaccion.vendedor_id === usuarioId;

    if (!esParticipante) {
      return res.status(403).json({
        ok: false,
        mensaje: 'No participas en esta transacción.'
      });
    }

    if (transaccion.estado === 'completada' || transaccion.estado === 'cancelada') {
      return res.status(409).json({
        ok: false,
        mensaje: 'No se puede modificar el punto de encuentro de una transacción cerrada.'
      });
    }

    const puntoEncuentro = await PuntoEncuentro.findByPk(punto_encuentro_id);
    if (!puntoEncuentro) {
      return res.status(404).json({ ok: false, mensaje: 'El punto de encuentro no existe.' });
    }

    const transaccionActualizada = await asignarPuntoEncuentroATransaccion(id, punto_encuentro_id);

    return res.status(200).json({
      ok: true,
      mensaje: 'Punto de encuentro vinculado a la transacción.',
      transaction: transaccionActualizada
    });
  } catch (error) {
    return next(error);
  }
}


async function classifyTransaction(req, res, next) {
  try {

    const transaccion_id = req.params.id;
    const usuario_id = req.usuario.usuario_id;
    const { comentario, puntuacion } = req.body || {};
    const p = Number(puntuacion);

    const transaccion = await Transaccion.findByPk(transaccion_id);
    if (!transaccion) { return res.status(400).json({ ok: false, mensaje: "No se ha encontrado la transacción." }) };



    const esComprador = transaccion.comprador_id == usuario_id;
    const esVendedor = transaccion.vendedor_id == usuario_id;

    if (!esComprador && !esVendedor) { return res.status(400).json({ ok: false, mensaje: "No puedes valorar esta transacción." }) }

    if (transaccion.estado !== "completada") { return res.status(400).json({ ok: false, mensaje: "Sólo se pueden valorar transacciones completadas." }) }

    const valoracion = await Valoracion.create({
      transaccion_id: transaccion.transaccion_id,
      evaluado_id: transaccion.vendedor_id,
      evaluador_id: transaccion.comprador_id,
      comentario: comentario,
      puntuacion: p,
    })


    return res.status(200).json({
      ok: true,
      mensaje: "Se ha valorado la transacción con éxito.",
      valoracion
    })

  } catch (error) {
    return next(error);
  }

}

async function requestRefund(req, res, next) {
  try {
    const transaccion_id = req.params.id;
    const comprador_id = req.usuario.usuario_id;

    const [solicitado] = await Transaccion.update(
      { estado: "reembolso_solicitado" },
      { where: { transaccion_id: transaccion_id, comprador_id: comprador_id, estado: "completada" } }
    );

    if (solicitado === 0) { return res.status(400).json({ ok: false, mensaje: "No se ha podido solicitar el reembolso." }) };

    return res.status(200).json({ ok: true, mensaje: "Se ha solicitado el reembolso correctamente." });

  } catch (error) {
    return next(error);
  }
}


async function approveRefund(req, res, next) {
  try {
    const transaccion_id = req.params.id;
    const vendedor_id = req.usuario.usuario_id;

    const [aprobado] = await Transaccion.update(
      { estado: "reembolsado" },
      {
        where: {
          transaccion_id: transaccion_id,
          vendedor_id: vendedor_id,
          estado: "reembolso_solicitado"
        }
      }
    );

    if (aprobado === 0) { return res.status(400).json({ ok: false, mensaje: "No se ha podido reembolsar el producto." }) };

    return res.status(200).json({ ok: true, mensaje: "El producto se ha reembolsado con éxito." })

  } catch (error) {
    return next(error);
  }
}


async function rejectRefund(req, res, next) {
  try {
    const transaccion_id = req.params.id;
    const vendedor_id = req.usuario.usuario_id;

    const [rechazado] = await Transaccion.update(
      { estado: "en_disputa" },
      {
        where: {
          transaccion_id: transaccion_id,
          vendedor_id: vendedor_id,
          estado: "reembolso_solicitado"
        }
      }
    );

    if (rechazado === 0) { return res.status(400).json({ ok: false, mensaje: "No se ha podido rechazar el reembolso de el producto." }) };

    return res.status(200).json({ ok: true, mensaje: "Haz rechazadoe el reembolso. Un administrador revisará el caso." })

  } catch (error) {
    return next(error);
  }
}

module.exports = {
  startPurchase,
  startBarterOffer,
  createBarterOffer,
  linkMeetingPoint,
  viewTransactionsDetails,
  confirmBarterOffer,
  rejectBarterOffer,
  generateInvoice,
  viewTransactions,
  confirmPurchase,
  rejectPurchase,
  classifyTransaction,
  requestRefund,
  approveRefund,
  rejectRefund
};