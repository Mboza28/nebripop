const {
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
  Logro,
  UsuarioLogro,
  Bloqueo,
} = require('../models/asociaciones'); // Ajusta a tu archivo de asociaciones

async function runSeed() {
  try {
    await sequelize.authenticate();
    // Si estás en desarrollo y quieres asegurar tablas antes del seed:
    await sequelize.sync();

    // 1. Usuarios (usamos UUIDs fijos para enlazar fácilmente en el seed)
    const usuariosData = [
      {
        usuario_id: '11111111-1111-4111-8111-111111111101',
        email: 'admin@nebripop.local',
        hash: '$2b$10$EjemploHashAdminNoUsarEnProd1234567890',
        nombre_usuario: 'admin_nebripop',
        latitud: 40.30825,
        longitud: -3.73269,
        reputacion: 5.0,
        estado: 'activo',
        rol: 'administrador',
        biografia: 'Administración de la plataforma NebriPop.',
        verificado: true,
      },
      {
        usuario_id: '11111111-1111-4111-8111-111111111102',
        email: 'miguel@nebripop.local',
        hash: '$2b$10$EjemploHashUsuario1NoUsarEnProd123456789',
        nombre_usuario: 'miguel_dev',
        latitud: 40.30500,
        longitud: -3.73000,
        reputacion: 4.8,
        estado: 'activo',
        rol: 'usuario',
        biografia: 'Vendo y hago trueques de electrónica y hardware.',
        verificado: true,
      },
      {
        usuario_id: '11111111-1111-4111-8111-111111111103',
        email: 'hugo@nebripop.local',
        hash: '$2b$10$EjemploHashUsuario2NoUsarEnProd123456789',
        nombre_usuario: 'hugo_ux',
        latitud: 40.44800,
        longitud: -3.71900,
        reputacion: 4.9,
        estado: 'activo',
        rol: 'premium',
        biografia: 'Diseño, periféricos y artículos en buen estado.',
        verificado: true,
      },
    ];

    for (const u of usuariosData) {
      await Usuario.findOrCreate({
        where: { usuario_id: u.usuario_id },
        defaults: u,
      });
    }

    // 2. Categorías (primero padres, luego subcategorías)
    const catCochesId = '22222222-2222-4222-8222-222222222201';
    const catMotosId = '22222222-2222-4222-8222-222222222201';
    const catMotorAccesoriosId = '22222222-2222-4222-8222-222222222201';
    const catModaAccesoriosId = '22222222-2222-4222-8222-222222222201';
    const catInmobiliariaId = '22222222-2222-4222-8222-222222222201';
    const catDeporteOcioId = '22222222-2222-4222-8222-222222222201';
    const catBicicletasId = '22222222-2222-4222-8222-222222222201';
    const catHogarJardinId = '22222222-2222-4222-8222-222222222201';
    const catElectrodomesticosId = '22222222-2222-4222-8222-222222222201';
    const catCineLibrosMusicaId = '22222222-2222-4222-8222-222222222201';
    const catNinosBebesId = '22222222-2222-4222-8222-222222222201';
    const catColeccionismoId = '22222222-2222-4222-8222-222222222201';
    const catConstruccionReformasId = '22222222-2222-4222-8222-222222222201';
    const catIndustriaAgriculturaId = '22222222-2222-4222-8222-222222222201';
    const catEmpleoId = '22222222-2222-4222-8222-222222222201';
    const catServiciosId = '22222222-2222-4222-8222-222222222201';
    const catElectronicaId = '22222222-2222-4222-8222-222222222201';
    const catHogarId = '22222222-2222-4222-8222-222222222202';
    const subAudioId = '22222222-2222-4222-8222-222222222203';

    const categoriasData = [
      {
        categoria_id: catElectronicaId,
        nombre: 'Electrónica',
        imagen_url: 'https://cdn.example.com/cats/electronica.webp',
        categoria_padre_id: null,
      },
      {
        categoria_id: catHogarId,
        nombre: 'Hogar y muebles',
        imagen_url: 'https://cdn.example.com/cats/hogar.webp',
        categoria_padre_id: null,
      },
      {
        categoria_id: subAudioId,
        nombre: 'Audio y sonido',
        imagen_url: 'https://cdn.example.com/cats/audio.webp',
        categoria_padre_id: catElectronicaId,
      },
    ];

    for (const c of categoriasData) {
      await Categoria.findOrCreate({
        where: { categoria_id: c.categoria_id },
        defaults: c,
      });
    }

    // 3. Puntos de encuentro
    const puntoId = '33333333-3333-4333-8333-333333333301';
    await PuntoEncuentro.findOrCreate({
      where: { punto_encuentro_id: puntoId },
      defaults: {
        punto_encuentro_id: puntoId,
        nombre: 'Intercambiador Moncloa - Acceso Principal',
        direccion: 'Plaza de la Moncloa, s/n, 28008 Madrid',
        latitud: 40.43450,
        longitud: -3.71960,
      },
    });

    // 4. Logros + UsuarioLogro
    const logroId = '44444444-4444-4444-8444-444444444401';
    await Logro.findOrCreate({
      where: { logro_id: logroId },
      defaults: {
        logro_id: logroId,
        nombre: 'Primer trueque',
        descripcion: 'Completa tu primera operación de intercambio en NebriPop.',
        icono_url: 'https://cdn.example.com/logros/primer-trueque.webp',
      },
    });

    await UsuarioLogro.findOrCreate({
      where: {
        usuario_id: '11111111-1111-4111-8111-111111111102',
        logro_id: logroId,
      },
      defaults: {
        usuario_logro_id: '44444444-4444-4444-8444-444444444499',
        usuario_id: '11111111-1111-4111-8111-111111111102',
        logro_id: logroId,
      },
    });

    // 5. Productos + Imágenes
    const prod1Id = '55555555-5555-4555-8555-555555555501';
    const prod2Id = '55555555-5555-4555-8555-555555555502';

    await Producto.findOrCreate({
      where: { producto_id: prod1Id },
      defaults: {
        producto_id: prod1Id,
        titulo: 'Auriculares inalámbricos estudio',
        descripcion: 'En perfecto estado, incluyen cable USB-C y funda rígida.',
        precio: 65.0,
        estado_publi: 'activo',
        acepta_trueque: true,
        vendedor_id: '11111111-1111-4111-8111-111111111102',
        categoria_id: subAudioId,
        latitud: 40.30500,
        longitud: -3.73000,
      },
    });

    await Producto.findOrCreate({
      where: { producto_id: prod2Id },
      defaults: {
        producto_id: prod2Id,
        titulo: 'Teclado mecánico compacto',
        descripcion: 'Switches táctiles, retroiluminación blanca, sin apenas uso.',
        precio: 55.0,
        estado_publi: 'activo',
        acepta_trueque: true,
        vendedor_id: '11111111-1111-4111-8111-111111111103',
        categoria_id: catElectronicaId,
        latitud: 40.44800,
        longitud: -3.71900,
      },
    });

    await ImagenProducto.findOrCreate({
      where: { imagen_id: '66666666-6666-4666-8666-666666666601' },
      defaults: {
        imagen_id: '66666666-6666-4666-8666-666666666601',
        producto_id: prod1Id,
        url: 'https://cdn.example.com/productos/prod1-1.webp',
      },
    });

    // 6. Conversación + Mensaje
    const convId = '77777777-7777-4777-8777-777777777701';
    await Conversacion.findOrCreate({
      where: { conversacion_id: convId },
      defaults: {
        conversacion_id: convId,
        comprador_id: '11111111-1111-4111-8111-111111111103',
        vendedor_id: '11111111-1111-4111-8111-111111111102',
        producto_id: prod1Id,
      },
    });

    await Mensaje.findOrCreate({
      where: { mensaje_id: '88888888-8888-4888-8888-888888888801' },
      defaults: {
        mensaje_id: '88888888-8888-4888-8888-888888888801',
        conversacion_id: convId,
        usuario_id: '11111111-1111-4111-8111-111111111103',
        contenido: '¿Te interesaría cambiarlo por el teclado mecánico?',
        leido: false,
      },
    });

    // 7. Transacción + Factura + Reembolso + Valoración + TicketSoporte
    const transId = '99999999-9999-4999-8999-999999999901';
    await Transaccion.findOrCreate({
      where: { transaccion_id: transId },
      defaults: {
        transaccion_id: transId,
        comprador_id: '11111111-1111-4111-8111-111111111103',
        vendedor_id: '11111111-1111-4111-8111-111111111102',
        producto_id: prod1Id,
        producto_trueque_id: prod2Id,
        punto_encuentro_id: puntoId,
        tipo: 'trueque',
        precio_final: 0.0,
        estado: 'completada',
        tracking_code: 'NBP-TRK-2026-000001',
      },
    });

    await Factura.findOrCreate({
      where: { factura_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01' },
      defaults: {
        factura_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01',
        transaccion_id: transId,
        importe: 65.0,
      },
    });

    await Reembolso.findOrCreate({
      where: { reembolso_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb01' },
      defaults: {
        reembolso_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb01',
        transaccion_id: transId,
        importe: 10.0,
        estado: 'Solicitado', // Revisa que coincida exactamente con tu ENUM
        motivo: 'Ajuste de diferencia acordado entre usuarios',
      },
    });

    await Valoracion.findOrCreate({
      where: { valoracion_id: 'cccccccc-cccc-4ccc-8ccc-cccccccccc01' },
      defaults: {
        valoracion_id: 'cccccccc-cccc-4ccc-8ccc-cccccccccc01',
        transaccion_id: transId,
        evaluado_id: '11111111-1111-4111-8111-111111111102',
        evaluador_id: '11111111-1111-4111-8111-111111111103',
        comentario: 'Trato rápido y todo tal como se describía.',
        puntuacion: 5.0,
      },
    });

    await TicketSoporte.findOrCreate({
      where: { ticket_soporte_id: 'dddddddd-dddd-4ddd-8ddd-dddddddddd01' },
      defaults: {
        ticket_soporte_id: 'dddddddd-dddd-4ddd-8ddd-dddddddddd01',
        asunto: 'Problema con la transacción',
        descripcion: 'La transacción se completó pero el producto presenta defectos.',
        transaccion_id: transId,
        usuario_id: '11111111-1111-4111-8111-111111111103',
        usuario_administrador_id: '11111111-1111-4111-8111-111111111101',
      },
    });

    // 8. Notificación + Bloqueo
    await Notificacion.findOrCreate({
      where: { notificacion_id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeee01' },
      defaults: {
        notificacion_id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeee01',
        usuario_id: '11111111-1111-4111-8111-111111111102',
        tipo: 'sistema',
        contenido: 'Has recibido una nueva valoración en tu perfil.',
        leido: false,
      },
    });

    await Bloqueo.findOrCreate({
      where: { bloqueo_id: 'ffffffff-ffff-4fff-8fff-fffffffffff1' },
      defaults: {
        bloqueo_id: 'ffffffff-ffff-4fff-8fff-fffffffffff1',
        usuario_id: '11111111-1111-4111-8111-111111111102',
        usuario_bloqueado_id: '11111111-1111-4111-8111-111111111101',
        motivo: 'Ejemplo de bloqueo de prueba',
      },
    });

    console.log('Seed completado correctamente.');
  } catch (error) {
    console.error('Error ejecutando el seed:', error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

runSeed();