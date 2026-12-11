const sequelize = require('../bbdd/conect');
const Usuario = require('./Usuario');
const Categoria = require('./Categoria');
const Producto = require('./Producto');
const ImagenProducto = require('./ImagenProducto');
const Transaccion = require('./Transaccion');
const PuntoEncuentro = require('./PuntoEncuentro');
const Factura = require('./Factura');
const Reembolso = require('./Reembolso');
const Valoracion = require('./Valoracion');
const TicketSoporte = require('./TicketSoporte');
const Conversacion = require('./Conversacion');
const Mensaje = require('./Mensaje');
const Notificacion = require('./Notificacion');
const Logro = require('./Logro');
const UsuarioLogro = require('./UsuarioLogro');
const Bloqueo = require('./Bloqueo');
const Favorito = require('./Favorito');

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

// ------------------- Producto <-> Transaccion (Principal y Trueque) -------------------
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

// ------------------- Transaccion & Usuario <-> Valoracion -------------------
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
  as: 'valoracionesEmitidas',
  foreignKey: 'evaluador_id',
  onDelete: 'RESTRICT'
});

Valoracion.belongsTo(Usuario, {
  as: 'evaluador',
  foreignKey: 'evaluador_id',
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

// ------------------- Transaccion & Usuario <-> TicketSoporte -------------------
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
  onDelete: 'SET NULL'
});

TicketSoporte.belongsTo(Usuario, {
  as: 'administrador',
  foreignKey: 'usuario_administrador_id',
  onDelete: 'SET NULL'
});

// ------------------- Conversacion <-> Usuario, Producto y Mensaje -------------------
Usuario.hasMany(Conversacion, {
  as: 'conversacionesComoComprador',
  foreignKey: 'comprador_id',
  onDelete: 'RESTRICT'
});

Conversacion.belongsTo(Usuario, {
  as: 'comprador',
  foreignKey: 'comprador_id',
  onDelete: 'RESTRICT'
});

Usuario.hasMany(Conversacion, {
  as: 'conversacionesComoVendedor',
  foreignKey: 'vendedor_id',
  onDelete: 'RESTRICT'
});

Conversacion.belongsTo(Usuario, {
  as: 'vendedor',
  foreignKey: 'vendedor_id',
  onDelete: 'RESTRICT'
});

Producto.hasMany(Conversacion, {
  as: 'conversaciones',
  foreignKey: 'producto_id',
  onDelete: 'RESTRICT'
});

Conversacion.belongsTo(Producto, {
  as: 'producto',
  foreignKey: 'producto_id',
  onDelete: 'RESTRICT'
});

Conversacion.hasMany(Mensaje, {
  as: 'mensajes',
  foreignKey: 'conversacion_id',
  onDelete: 'CASCADE'
});

Mensaje.belongsTo(Conversacion, {
  as: 'conversacion',
  foreignKey: 'conversacion_id',
  onDelete: 'CASCADE'
});

Usuario.hasMany(Mensaje, {
  as: 'mensajesEnviados',
  foreignKey: 'usuario_id',
  onDelete: 'RESTRICT'
});

Mensaje.belongsTo(Usuario, {
  as: 'autor',
  foreignKey: 'usuario_id',
  onDelete: 'RESTRICT'
});

// ------------------- Usuario <-> Notificacion -------------------
Usuario.hasMany(Notificacion, {
  as: 'notificaciones',
  foreignKey: 'usuario_id',
  onDelete: 'CASCADE'
});

Notificacion.belongsTo(Usuario, {
  as: 'usuario',
  foreignKey: 'usuario_id',
  onDelete: 'CASCADE'
});

// ------------------- Usuario <-> Logro (N:M a traves de UsuarioLogro) -------------------
Usuario.belongsToMany(Logro, {
  through: UsuarioLogro,
  as: 'logros',
  foreignKey: 'usuario_id',
  otherKey: 'logro_id'
});

Logro.belongsToMany(Usuario, {
  through: UsuarioLogro,
  as: 'usuarios',
  foreignKey: 'logro_id',
  otherKey: 'usuario_id'
});

Usuario.hasMany(UsuarioLogro, {
  as: 'usuarioLogros',
  foreignKey: 'usuario_id',
  onDelete: 'CASCADE'
});

UsuarioLogro.belongsTo(Usuario, {
  as: 'usuario',
  foreignKey: 'usuario_id',
  onDelete: 'CASCADE'
});

Logro.hasMany(UsuarioLogro, {
  as: 'usuarioLogros',
  foreignKey: 'logro_id',
  onDelete: 'CASCADE'
});

UsuarioLogro.belongsTo(Logro, {
  as: 'logro',
  foreignKey: 'logro_id',
  onDelete: 'CASCADE'
});

// ------------------- Usuario <-> Bloqueo -------------------
Usuario.hasMany(Bloqueo, {
  as: 'bloqueosRealizados',
  foreignKey: 'usuario_id',
  onDelete: 'CASCADE'
});

Bloqueo.belongsTo(Usuario, {
  as: 'bloqueador',
  foreignKey: 'usuario_id',
  onDelete: 'CASCADE'
});

Usuario.hasMany(Bloqueo, {
  as: 'bloqueosRecibidos',
  foreignKey: 'usuario_bloqueado_id',
  onDelete: 'CASCADE'
});

Bloqueo.belongsTo(Usuario, {
  as: 'bloqueado',
  foreignKey: 'usuario_bloqueado_id',
  onDelete: 'CASCADE'
});

// ------------------- Usuario <-> Producto (Favoritos N:M a traves de Favorito) -------------------
Usuario.belongsToMany(Producto, {
  through: Favorito,
  as: 'productosFavoritos',
  foreignKey: 'usuario_id',
  otherKey: 'producto_id',
});

Producto.belongsToMany(Usuario, {
  through: Favorito,
  as: 'usuariosQueMarcaronFavorito',
  foreignKey: 'producto_id',
  otherKey: 'usuario_id',
});

Usuario.hasMany(Favorito, {
  as: 'favoritos',
  foreignKey: 'usuario_id',
  onDelete: 'CASCADE',
});

Favorito.belongsTo(Usuario, {
  as: 'usuario',
  foreignKey: 'usuario_id',
  onDelete: 'CASCADE',
});

Producto.hasMany(Favorito, {
  as: 'favoritos',
  foreignKey: 'producto_id',
  onDelete: 'CASCADE',
});

Favorito.belongsTo(Producto, {
  as: 'producto',
  foreignKey: 'producto_id',
  onDelete: 'CASCADE',
});

module.exports = {
  sequelize,
  Usuario,
  Categoria,
  Producto,
  ImagenProducto,
  Transaccion,
  PuntoEncuentro,
  Factura,
  Reembolso,
  Valoracion,
  TicketSoporte,
  Conversacion,
  Mensaje,
  Notificacion,
  TIPOS_NOTIFICACION: Notificacion.TIPOS_NOTIFICACION,
  Logro,
  UsuarioLogro,
  Bloqueo,
  Favorito
};