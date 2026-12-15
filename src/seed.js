const {
  sequelize,
  Usuario,
  Categoria,
  Producto,
  PuntoEncuentro,
  Transaccion,
  ImagenProducto,
  Factura,
  Reembolso,
  Valoracion,
  TicketSoporte,
  Notificacion
} = require('./models/asociaciones');

async function seed() {
  try {
    await sequelize.authenticate(); //Comprueba si la base de datos puede conectarse y autenticarse correctamente contra la bbdd configurada.
    console.log('Conexión a la base de datos establecida.');

    await sequelize.sync(); // Irá a la estructura de la base de datos y verificará si las tablas de la base de datos están creadas.
    console.log('Tablas sincronizadas.');

    const usuariosExistentes = await Usuario.count();
    if (usuariosExistentes > 0) {
      console.log('Ya existen datos en la base de datos. Seed omitido para evitar duplicados.');
      return;
    }


    //El sequelize.transaction() hace que si existe algún error al crear un registro, deshace lo que creó para que no hayan registros vacios en la base de datos.
    const resultado = await sequelize.transaction(async (t) => {
      const vendedor = await Usuario.create({
        email: 'ana.vendedora@nebripop.com',
        hash: '$2b$10$hash_demo_vendedora',
        nombre_usuario: 'ana_vendedora',
        latitud: 40.41677500,
        longitud: -3.70379000,
        reputacion: 4.75,
        estado: 'activo',
        rol: 'premium',
        biografia: 'Vendedora de artículos tecnológicos.',
        verificado: true
      }, { transaction: t });

      const comprador = await Usuario.create({
        email: 'luis.comprador@nebripop.com',
        hash: '$2b$10$hash_demo_comprador',
        nombre_usuario: 'luis_comprador',
        latitud: 40.42000000,
        longitud: -3.70500000,
        reputacion: 4.20,
        estado: 'activo',
        rol: 'usuario',
        biografia: 'Busco buenos productos de segunda mano.',
        verificado: false
      }, { transaction: t });

      const admin = await Usuario.create({
        email: 'soporte@nebripop.com',
        hash: '$2b$10$hash_demo_admin',
        nombre_usuario: 'admin_soporte',
        latitud: 40.41500000,
        longitud: -3.70200000,
        reputacion: 5.00,
        estado: 'activo',
        rol: 'soporte',
        biografia: 'Equipo de soporte de Nebripop.',
        verificado: true
      }, { transaction: t });

      const categoriaPadre = await Categoria.create({
        nombre: 'Tecnología',
        imagen_url: 'https://ejemplo.com/categorias/tecnologia.png',
        categoria_padre_id: null
      }, { transaction: t });

      const categoriaHija = await Categoria.create({
        nombre: 'Periféricos',
        imagen_url: 'https://ejemplo.com/categorias/perifericos.png',
        categoria_padre_id: categoriaPadre.categoria_id
      }, { transaction: t });

      const producto = await Producto.create({
        titulo: 'Teclado mecánico Logitech',
        descripcion: 'Teclado mecánico en muy buen estado, switches marrones.',
        precio: 45.00,
        estado_publi: 'vendido',
        acepta_trueque: true,
        vendedor_id: vendedor.usuario_id,
        categoria_id: categoriaHija.categoria_id,
        latitud: 40.41677500,
        longitud: -3.70379000
      }, { transaction: t });

      const productoTrueque = await Producto.create({
        titulo: 'Ratón gaming',
        descripcion: 'Ratón gaming con poco uso, ideal para trueque.',
        precio: 25.00,
        estado_publi: 'activo',
        acepta_trueque: true,
        vendedor_id: comprador.usuario_id,
        categoria_id: categoriaHija.categoria_id,
        latitud: 40.42000000,
        longitud: -3.70500000
      }, { transaction: t });

      await ImagenProducto.create({
        producto_id: producto.producto_id,
        url: 'https://ejemplo.com/productos/teclado-1.jpg'
      }, { transaction: t });

      await ImagenProducto.create({
        producto_id: producto.producto_id,
        url: 'https://ejemplo.com/productos/teclado-2.jpg'
      }, { transaction: t });

      const puntoEncuentro = await PuntoEncuentro.create({
        nombre: 'Plaza Mayor',
        direccion: 'Plaza Mayor, Madrid',
        latitud: 40.41536300,
        longitud: -3.70739800
      }, { transaction: t });

      const transaccion = await Transaccion.create({
        comprador_id: comprador.usuario_id,
        vendedor_id: vendedor.usuario_id,
        producto_id: producto.producto_id,
        producto_trueque_id: null,
        punto_encuentro_id: puntoEncuentro.punto_encuentro_id,
        tipo: 'compra',
        precio_final: 45.00,
        estado: 'completada',
        tracking_code: null
      }, { transaction: t });

      const factura = await Factura.create({
        transaccion_id: transaccion.transaccion_id,
        importe: 45.00
      }, { transaction: t });

      const reembolso = await Reembolso.create({
        transaccion_id: transaccion.transaccion_id,
        importe: 45.00,
        estado: 'Solicitado',
        motivo: 'El comprador solicitó revisión del producto.'
      }, { transaction: t });

      const valoracion = await Valoracion.create({
        transaccion_id: transaccion.transaccion_id,
        evaluado_id: vendedor.usuario_id,
        evaluador_id: comprador.usuario_id,
        comentario: 'Excelente vendedor, producto tal como se describía.',
        puntuacion: 5.0
      }, { transaction: t });

      const ticket = await TicketSoporte.create({
        asunto: 'Problema con el producto',
        descripcion: 'El producto recibido no coincide con la descripción del anuncio.',
        transaccion_id: transaccion.transaccion_id,
        usuario_id: comprador.usuario_id,
        usuario_administrador_id: admin.usuario_id
      }, { transaction: t });

      await Notificacion.create({
        usuario_id: comprador.usuario_id,
        tipo: 'transaccion',
        titulo: 'Compra completada',
        contenido: `Tu compra de "${producto.titulo}" se ha completado correctamente.`,
        referencia_id: transaccion.transaccion_id,
        url: `/transacciones/${transaccion.transaccion_id}`,
        leido: false
      }, { transaction: t });

      await Notificacion.create({
        usuario_id: vendedor.usuario_id,
        tipo: 'valoracion',
        titulo: 'Nueva valoración recibida',
        contenido: 'Luis ha valorado tu perfil con 5 estrellas.',
        referencia_id: valoracion.valoracion_id,
        url: `/usuarios/${vendedor.usuario_id}/reviews`,
        leido: false
      }, { transaction: t });

      await Notificacion.create({
        usuario_id: vendedor.usuario_id,
        tipo: 'sistema',
        titulo: 'Bienvenido a Nebripop',
        contenido: 'Tu cuenta está verificada. Ya puedes publicar tus productos.',
        leido: true,
        leida_en: new Date()
      }, { transaction: t });

      return {
        vendedorId: vendedor.usuario_id,
        compradorId: comprador.usuario_id,
        adminId: admin.usuario_id,
        categoriaPadreId: categoriaPadre.categoria_id,
        categoriaHijaId: categoriaHija.categoria_id,
        productoId: producto.producto_id,
        productoTruequeId: productoTrueque.producto_id,
        puntoEncuentroId: puntoEncuentro.punto_encuentro_id,
        transaccionId: transaccion.transaccion_id,
        facturaId: factura.factura_id,
        reembolsoId: reembolso.reembolso_id,
        valoracionId: valoracion.valoracion_id,
        ticketId: ticket.ticket_soporte_id
      };
    });

    console.log('Seed completado correctamente.');
    console.table(resultado);
  } catch (error) {
    console.error('Error durante el seed:', error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
    console.log('Conexión cerrada.');
  }
}

seed();
