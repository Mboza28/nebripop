const { Op, fn, col } = require('sequelize');
const { Usuario, Producto, ImagenProducto, Valoracion, Logro, UsuarioLogro, Favorito, Conversacion, Bloqueo,
TicketSoporte, Transaccion, PuntoEncuentro } = require('../models/asociaciones');

async function buscarUsuarioPorEmail(email, {incluirHash = false} = {}){
  if (!email) return null;

  const emailNormalizado = email.trim().toLowerCase();

  return Usuario.findOne({
    where: { 
      email: emailNormalizado 
    },
    attributes: incluirHash ? undefined : {exclude: ['hash']}
  });
}

async function buscarUsuarioPorNombreUsuario(nombreUsuario){
  if(!nombreUsuario) return null;

  const nombreNormalizado = nombreUsuario.trim().toLowerCase();

  return Usuario.findOne({
    where: {
      nombre_usuario: nombreNormalizado
    },
    attributes: {
      exclude: ['hash']
    }
  })
}

async function buscarUsuarioPorId(usuarioId){
  if (!usuarioId) return null;

  return Usuario.findByPk(usuarioId, {
    attributes: {
      exclude: ['hash']
    }
  });
}

async function buscarProductosPorUsuario(usuarioId){
  if (!usuarioId) return [];

  return Producto.findAll({
    where: {
      vendedor_id: usuarioId
    },
    include: [
      {
        model: ImagenProducto,
        as: 'imagenes',
        attributes: ['url', 'orden'],
        separate: true,
        order: [['orden', 'ASC']]
      }
    ],
    order: [['fecha_publi', 'DESC']]
  });
}



async function crearUsuario(datosUsuario){
  const usuarioCreado = await Usuario.create(datosUsuario);

  return Usuario.findByPk(usuarioCreado.usuario_id, {
    attributes: {
      exclude: ['hash']
    }
  });
}

async function actualizarHashUsuario(usuarioId, nuevoHash){
  if(!usuarioId || !nuevoHash) return null;

  const [filasActualizadas] = await Usuario.update(
    { hash: nuevoHash },
    { where: {usuario_id: usuarioId}}
  );

  return filasActualizadas > 0
}


async function buscarValoracionesUsuario(usuarioId){
  if(!usuarioId) return [];

  return Valoracion.findAll({
    where:{evaluado_id:usuarioId},
    include:[
      {
        model: Usuario,
        as: 'evaluador',
        attributes: ['usuario_id', 'nombre_usuario', 'biografia', 'reputacion', 'verificado']
      }
    ],
    order: [['fecha', 'DESC']]
  })
}


async function buscarLogrosUsuario (usuarioId){
  if(!usuarioId) return [];

  return UsuarioLogro.findAll({
    where:{
      usuario_id: usuarioId
    },
    include:[
      {
        model: Logro,
        as: 'logro',
        attributes: ['logro_id', 'nombre', 'descripcion', 'icono_url']
      }
    ],
    order:[['fecha_obtencion', 'DESC']]
  });
}

async function buscarProductosFavoritos (usuarioId){
  if(!usuarioId) return [];

  return Favorito.findAll({
    where:{
      usuario_id: usuarioId
    },
    include:[
      {
        model: Producto,
        as: 'producto',
        include:[{
          model: ImagenProducto,
          as:'imagenes',
          attributes:['url', 'orden'],
          separate: true,
          order:[['orden', 'ASC']]
        }]
      }
    ],
    order:[['creado_en', 'DESC']]
  })
}

async function buscarChatUsuario (usuarioId){
  if(!usuarioId) return [];
  return Conversacion.findAll({
    where:{
      [Op.or]:[
        {comprador_id: usuarioId},
        {vendedor_id: usuarioId}
      ]
    },
    include:[
      {
        model: Usuario,
        as: 'comprador',
        attributes: ['usuario_id', 'nombre_usuario', 'reputacion', 'verificado']
      },
      {
        model: Usuario,
        as: 'vendedor',
        attributes:['usuario_id', 'nombre_usuario', 'reputacion', 'verificado']
      },
      {
        model: Producto,
        as: 'producto',
        attributes:['producto_id', 'titulo', 'precio', 'estado_publi']
      }
    ],
    order:[['creada_en', 'DESC']]
  })
}


async function buscarUsuariosBloqueados(usuarioId){
  if(!usuarioId) return [];
  return Bloqueo.findAll({
    where:{
      usuario_id: usuarioId
    },
    include:[
      {
        model: Usuario,
        as: 'bloqueado',
        attributes:['usuario_id', 'nombre_usuario', 'reputacion', 'verificado']
      }
    ],
    order:[['fecha', 'DESC']]
  })
}

async function buscarTicketsSoporteUsuario(usuarioId){
  if(!usuarioId) return [];
  return TicketSoporte.findAll({
    where:{
    usuario_id: Usuario
    },
    include:[
      {
        model: Usuario,
        as: 'administrador',
        attributes:['usuario_id', 'nombre_usuario', 'reputacion', 'verificado']
      },
      {
        model: Transaccion,
        as:'transaccion',
        attributes:['transaccion_id', 'tipo', 'estado', 'precio_final'],
        include:[
          {
            model: Producto,
            as: 'producto',
            attributes:['producto_id', 'titulo']
          }
        ]
      }
    ],
    order:[['fecha','DESC']]
  })
}

async function buscarTransaccionUsuario(usuarioId){
  if(!usuarioId) return [];

  const transacciones = await Transaccion.findAll({
    where:{
      [Op.or]:[
        {comprador_id: usuarioId},
        {vendedor_id: usuarioId}
      ]
    },
    include:[
      {
        model: Usuario,
        as: 'comprador',
        attributes:['usuario_id', 'nombre_usuario', 'reputacion', verificado]
      },
      {
        model: Usuario,
        as: 'vendedor',
        attributes:['usuario_id', 'nombre_usuario', 'reputacion', 'verificado']
      },
      {
        model: Producto,
        as: 'producto',
        attributes:['producto_id', 'titulo', 'precio']
      },
      {
        model: Producto,
        as: 'productoTrueque',
        attributes:['producto_id', 'titulo', 'precio']
      },
      {
        model: PuntoEncuentro,
        as: 'puntoEncuentro',
        attributes:['punto_encuentro_id', 'nombre', 'direccion']
      }
    ],
    order: [['fecha', 'DESC']]
  })
  return transacciones.map((transaccion) => {
    const datos = transaccion.toJSON();

    if (datos.tipo === 'trueque'){
      datos.tipoUsuario = 'trueque'
    }else if(String(datos.comprador_id) === String(usuarioId)){
      datos.tipoUsuario = 'compra'
    }else{
      datos.tipoUsuario = 'venta'
    }

    return datos;
  })
}




module.exports = {
  buscarUsuarioPorEmail,
  buscarUsuarioPorNombreUsuario,
  buscarUsuarioPorId,
  buscarProductosPorUsuario,
  crearUsuario,
  actualizarHashUsuario,
  buscarValoracionesUsuario,
  buscarLogrosUsuario,
  buscarProductosFavoritos,
  buscarChatUsuario,
  buscarUsuariosBloqueados,
  buscarTicketsSoporteUsuario,
  buscarTransaccionUsuario
};