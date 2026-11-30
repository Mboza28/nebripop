const Usuario = require('./Usuario');
const Categoria = require('./Categoria');
const Producto = require('./Producto');
const Transaccion = require('./Transaccion');
const PuntoEncuentro = require('./PuntoEncuentro');
const Factura = require('./Factura');
const ImagenProducto = require('./ImagenProducto');
const Reembolso = require('./Reembolso');
const TicketSoporte = require('./TicketSoporte');
const Valoracion = require('./Valoracion');
const sequelize = require('../bbdd/conect');


// ------------------- Categoria con su subcategoria -------------------
Categoria.hasMany(Categoria, {
  as: 'subcategorias',
  foreignKey: 'categoria_padre_id',
  onDelete: 'SET NULL'
});

Categoria.belongsTo(Categoria, {
  as: 'categoriaPadre',
  foreignKey: 'categoria_padre_id',
  onDelete: 'SET NULL'
});


// ------------------- Usuario <-> Producto -------------------

Usuario.hasMany(Producto, {
  as: 'productos',
  foreignKey: 'vendedor_id',
  onDelete: 'RESTRICT'
});

Producto.belongsTo(Usuario, {
  as: 'vendedor',
  foreignKey: 'vendedor_id',
  onDelete: 'RESTRICT'
});


// ------------------- Categoria <-> Producto -------------------

Categoria.hasMany(Producto, {
  as: 'productos',
  foreignKey: 'categoria_id',
  onDelete: 'RESTRICT'
});

Producto.belongsTo(Categoria, {
  as: 'categoria',
  foreignKey: 'categoria_id',
  onDelete: 'RESTRICT'
});


// ------------------- Usuario <-> Transaccion (Comprador y Vendedor) -------------------

Usuario.hasMany(Transaccion, {
  as: 'compras',
  foreignKey: 'comprador_id',
  onDelete: 'RESTRICT'
});

Transaccion.belongsTo(Usuario, {
  as: 'comprador',
  foreignKey: 'comprador_id',
  onDelete: 'RESTRICT'
});

Usuario.hasMany(Transaccion, {
  as: 'ventas',
  foreignKey: 'vendedor_id',
  onDelete: 'RESTRICT'
});

Transaccion.belongsTo(Usuario, {
  as: 'vendedor',
  foreignKey: 'vendedor_id',
  onDelete: 'RESTRICT'
});


// ------------------- Producto <-> Transaccion (Producto principal y Producto de trueque) -------------------

Producto.hasMany(Transaccion, {
  as: 'transacciones',
  foreignKey: 'producto_id',
  onDelete: 'RESTRICT'
});

Transaccion.belongsTo(Producto, {
  as: 'producto',
  foreignKey: 'producto_id',
  onDelete: 'RESTRICT'
});

Producto.hasMany(Transaccion, {
  as: 'truequesOfrecidos',
  foreignKey: 'producto_trueque_id',
  onDelete: 'RESTRICT'
});

Transaccion.belongsTo(Producto, {
  as: 'productoTrueque',
  foreignKey: 'producto_trueque_id',
  onDelete: 'RESTRICT'
});


// ------------------- PuntoEncuentro <-> Transaccion -------------------

PuntoEncuentro.hasMany(Transaccion, {
  as: 'transacciones',
  foreignKey: 'punto_encuentro_id',
  onDelete: 'SET NULL'
});

Transaccion.belongsTo(PuntoEncuentro, {
  as: 'puntoEncuentro',
  foreignKey: 'punto_encuentro_id',
  onDelete: 'SET NULL'
});



// ------------------- Producto <-> ImagenProducto -------------------

Producto.hasMany(ImagenProducto, {
  as: 'imagenes',
  foreignKey: 'producto_id',
  onDelete: 'CASCADE'
});

ImagenProducto.belongsTo(Producto, {
  as: 'producto',
  foreignKey: 'producto_id',
  onDelete: 'CASCADE'
});


// ------------------- Transaccion <-> Factura -------------------

Transaccion.hasOne(Factura, {
  as: 'factura',
  foreignKey: 'transaccion_id',
  onDelete: 'RESTRICT'
});

Factura.belongsTo(Transaccion, {
  as: 'transaccion',
  foreignKey: 'transaccion_id',
  onDelete: 'RESTRICT'
});


// ------------------- Transaccion <-> Reembolso -------------------

Transaccion.hasMany(Reembolso, {
  as: 'reembolsos',
  foreignKey: 'transaccion_id',
  onDelete: 'RESTRICT'
});

Reembolso.belongsTo(Transaccion, {
  as: 'transaccion',
  foreignKey: 'transaccion_id',
  onDelete: 'RESTRICT'
});


// ------------------- Transaccion / Usuario <-> Valoracion -------------------

Transaccion.hasMany(Valoracion, {
  as: 'valoraciones',
  foreignKey: 'transaccion_id',
  onDelete: 'RESTRICT'
});

Valoracion.belongsTo(Transaccion, {
  as: 'transaccion',
  foreignKey: 'transaccion_id',
  onDelete: 'RESTRICT'
});

Usuario.hasMany(Valoracion, {
  as: 'valoracionesRecibidas',
  foreignKey: 'evaluado_id',
  onDelete: 'RESTRICT'
});

Valoracion.belongsTo(Usuario, {
  as: 'evaluado',
  foreignKey: 'evaluado_id',
  onDelete: 'RESTRICT'
});

Usuario.hasMany(Valoracion, {
  as: 'valoracionesEmitidas',
  foreignKey: 'evaluador_id',
  onDelete: 'RESTRICT'
});

Valoracion.belongsTo(Usuario, {
  as: 'evaluador',
  foreignKey: 'evaluador_id',
  onDelete: 'RESTRICT'
});


// ------------------- Transaccion / Usuario <-> TicketSoporte -------------------

Transaccion.hasMany(TicketSoporte, {
  as: 'ticketsSoporte',
  foreignKey: 'transaccion_id',
  onDelete: 'RESTRICT'
});

TicketSoporte.belongsTo(Transaccion, {
  as: 'transaccion',
  foreignKey: 'transaccion_id',
  onDelete: 'RESTRICT'
});

Usuario.hasMany(TicketSoporte, {
  as: 'ticketsCreados',
  foreignKey: 'usuario_id',
  onDelete: 'RESTRICT'
});

TicketSoporte.belongsTo(Usuario, {
  as: 'usuario',
  foreignKey: 'usuario_id',
  onDelete: 'RESTRICT'
});

Usuario.hasMany(TicketSoporte, {
  as: 'ticketsAsignados',
  foreignKey: 'usuario_administrador_id',
  onDelete: 'RESTRICT'
});

TicketSoporte.belongsTo(Usuario, {
  as: 'administrador',
  foreignKey: 'usuario_administrador_id',
  onDelete: 'RESTRICT'
});


module.exports = {
  sequelize,
  Usuario,
  Categoria,
  Producto,
  PuntoEncuentro,
  Transaccion,
  Factura,
  ImagenProducto,
  Reembolso,
  TicketSoporte,
  Valoracion
};