/*
 * Auditoría de las rutas /api/products.
 *
 * Ejecutar:  pnpm test:products   (o: node test/products.test.js)
 *
 * Igual que la suite de transacciones, cada test describe el comportamiento
 * CORRECTO. Un FAIL indica que la ruta no cumple lo esperado; el detalle muestra
 * el status real, el cuerpo de la respuesta o el efecto real en la base de datos.
 */

const crypto = require('node:crypto');

const {
  Audit,
  request,
  startApp,
  raw,
  makeUser,
  makeCategory,
  makeProduct,
  makeImage,
  signToken,
  cleanup
} = require('./helpers/harness');

const MADRID = { latitud: 40.4168, longitud: -3.7038 };
const BARCELONA = { latitud: 41.3874, longitud: 2.1686 };

function listOfProducts(json) {
  const list = json?.productos ?? json?.products;
  return Array.isArray(list) ? list : null;
}

function ids(list) {
  return list.map((product) => product.producto_id);
}

(async () => {
  const audit = new Audit('products');
  const fixtures = {
    userIds: [],
    productIds: [],
    puntoIds: [],
    categoryIds: []
  };

  let real;

  try {
    real = await startApp();

    // =====================================================================
    // FIXTURES
    // =====================================================================
    const categoriaId = await makeCategory('AUDIT_PROD_CATEGORY');
    const otraCategoriaId = await makeCategory('AUDIT_PROD_CATEGORY_2');
    fixtures.categoryIds.push(categoriaId, otraCategoriaId);

    const seller = await makeUser('audit_prod_seller');
    const buyer = await makeUser('audit_prod_buyer');
    const third = await makeUser('audit_prod_third');
    const suspended = await makeUser('audit_prod_suspended', 'suspendido');
    fixtures.userIds.push(seller.id, buyer.id, third.id, suspended.id);

    const newProduct = async (ownerId, overrides = {}) => {
      const id = await makeProduct(ownerId, categoriaId, overrides);
      fixtures.productIds.push(id);
      return id;
    };

    const tokenSeller = signToken(seller.id);
    const tokenBuyer = signToken(buyer.id);
    const tokenThird = signToken(third.id);

    const suffix = crypto.randomUUID().slice(0, 8);
    const tituloAlpha = `AUDIT_PRODUCT_ALPHA_${suffix}`;
    const tituloBeta = `AUDIT_PRODUCT_BETA_${suffix}`;

    const pAlpha = await newProduct(seller.id, {
      titulo: tituloAlpha,
      descripcion: 'Producto de auditoria alpha',
      precio: 100,
      acepta_trueque: true,
      ...MADRID
    });
    const pBeta = await newProduct(seller.id, {
      titulo: tituloBeta,
      descripcion: 'Producto de auditoria beta',
      precio: 250,
      acepta_trueque: false,
      ...BARCELONA
    });
    const pThird = await newProduct(third.id, {
      titulo: `AUDIT_PRODUCT_THIRD_${suffix}`,
      precio: 90,
      acepta_trueque: true
    });
    const pSold = await newProduct(seller.id, {
      titulo: `AUDIT_PRODUCT_SOLD_${suffix}`,
      precio: 60,
      estado_publi: 'vendido',
      ...MADRID
    });
    const pPatch = await newProduct(seller.id, {
      titulo: `AUDIT_PRODUCT_PATCH_${suffix}`,
      precio: 120,
      ...MADRID
    });
    const pDelete = await newProduct(seller.id, {
      titulo: `AUDIT_PRODUCT_DELETE_${suffix}`,
      precio: 130
    });
    const pDeleteTwice = await newProduct(seller.id, {
      titulo: `AUDIT_PRODUCT_DELETE_2_${suffix}`,
      precio: 140
    });

    await makeImage(pAlpha, 'https://audit.test/segunda.png', 2);
    await makeImage(pAlpha, 'https://audit.test/primera.png', 1);
    await makeImage(pThird, 'https://audit.test/tercero.png', 1);

    const randomUuid = crypto.randomUUID();

    // =====================================================================
    // 0. AUTENTICACIÓN
    // =====================================================================
    audit.section('Autenticación (verifyToken)');

    await audit.check('GET /me sin token', () =>
      request(real.baseUrl, 'GET', '/api/products/me'), 401);

    await audit.check('GET /me con token inválido', () =>
      request(real.baseUrl, 'GET', '/api/products/me', { token: 'basura' }), 401);

    await audit.check('GET /me con token caducado', () =>
      request(real.baseUrl, 'GET', '/api/products/me', {
        token: signToken(seller.id, { expiresIn: -10 })
      }), 401);

    await audit.check('GET /me con usuario suspendido', () =>
      request(real.baseUrl, 'GET', '/api/products/me', {
        token: signToken(suspended.id)
      }), 403);

    // =====================================================================
    // 1. GET /me
    // =====================================================================
    audit.section('GET /me (showProductsProfile)');

    await audit.check('Devuelve solo los productos del usuario autenticado', () =>
      request(real.baseUrl, 'GET', '/api/products/me', { token: tokenSeller }), 200, (response) => {
      const list = listOfProducts(response.json);
      if (!list) return 'la respuesta no contiene un array de productos';
      if (!ids(list).includes(pAlpha)) return 'no incluye un producto propio';
      if (ids(list).includes(pThird)) return 'incluye el producto de otro usuario';
      if (list.some((product) => product.vendedor_id !== seller.id)) return 'hay productos de otro vendedor';
      return true;
    });

    await audit.check('Incluye las imágenes ordenadas por "orden"', () =>
      request(real.baseUrl, 'GET', '/api/products/me', { token: tokenSeller }), 200, (response) => {
      const list = listOfProducts(response.json) || [];
      const product = list.find((item) => item.producto_id === pAlpha);
      if (!product) return 'no aparece el producto con imágenes';
      const images = product.imagenes;
      if (!Array.isArray(images) || images.length !== 2) {
        return 'imagenes=' + JSON.stringify(images);
      }
      if (images[0].url !== 'https://audit.test/primera.png') {
        return 'orden incorrecto: ' + images.map((image) => image.url).join(', ');
      }
      return true;
    });

    // =====================================================================
    // 2. POST /create
    // =====================================================================
    audit.section('POST /create (createNewProduct)');

    const validCreate = {
      nombreProducto: `AUDIT_PRODUCT_CREATED_${suffix}`,
      descripcionProducto: 'Producto creado por la suite de auditoria',
      precioProducto: 75,
      categoriaId
    };

    await audit.check('Sin token', () =>
      request(real.baseUrl, 'POST', '/api/products/create', {
        body: validCreate,
        timeoutMs: 2000
      }), 401);

    await audit.check('Alta válida', () =>
      request(real.baseUrl, 'POST', '/api/products/create', {
        token: tokenSeller,
        body: validCreate,
        timeoutMs: 2000
      }), 201, async (response) => {
      const productId = response.json?.product?.producto_id;
      if (!productId) return 'la respuesta no devuelve product.producto_id';
      const rows = await raw('SELECT * FROM producto WHERE producto_id = ?', [productId]);
      if (!rows.length) return 'no se creó el producto en la base de datos';
      const product = rows[0];
      if (product.vendedor_id !== seller.id) return 'vendedor_id=' + product.vendedor_id;
      if (product.titulo !== validCreate.nombreProducto) return 'titulo=' + product.titulo;
      if (product.descripcion !== validCreate.descripcionProducto) return 'descripcion incorrecta';
      if (String(product.precio) !== '75.00') return 'precio=' + product.precio;
      if (product.categoria_id !== categoriaId) return 'categoria_id=' + product.categoria_id;
      if (product.estado_publi !== 'activo') return 'estado_publi=' + product.estado_publi;
      return true;
    });

    await audit.check('Faltan campos obligatorios', () =>
      request(real.baseUrl, 'POST', '/api/products/create', {
        token: tokenSeller,
        body: { nombreProducto: 'Solo titulo' },
        timeoutMs: 2000
      }), 400);

    await audit.check('Categoría inexistente', () =>
      request(real.baseUrl, 'POST', '/api/products/create', {
        token: tokenSeller,
        body: { ...validCreate, categoriaId: randomUuid },
        timeoutMs: 2000
      }), 400);

    await audit.check('Precio no numérico', () =>
      request(real.baseUrl, 'POST', '/api/products/create', {
        token: tokenSeller,
        body: { ...validCreate, precioProducto: 'abc' },
        timeoutMs: 2000
      }), 400);

    await audit.check('Precio negativo o cero', () =>
      request(real.baseUrl, 'POST', '/api/products/create', {
        token: tokenSeller,
        body: { ...validCreate, precioProducto: -5 },
        timeoutMs: 2000
      }), 400);

    await audit.check('Título demasiado largo (> 100 caracteres de columna)', () =>
      request(real.baseUrl, 'POST', '/api/products/create', {
        token: tokenSeller,
        body: { ...validCreate, nombreProducto: 'X'.repeat(300) },
        timeoutMs: 2000
      }), 400);

    await audit.check('El vendedor sale del token, no del body', () =>
      request(real.baseUrl, 'POST', '/api/products/create', {
        token: tokenSeller,
        body: {
          ...validCreate,
          nombreProducto: `AUDIT_PRODUCT_SPOOF_${suffix}`,
          vendedor_id: third.id,
          usuario_id: third.id
        },
        timeoutMs: 2000
      }), 201, async (response) => {
      const productId = response.json?.product?.producto_id;
      if (!productId) return 'la respuesta no devuelve product.producto_id';
      const rows = await raw('SELECT vendedor_id FROM producto WHERE producto_id = ?', [productId]);
      if (!rows.length) return 'no se creó el producto';
      if (rows[0].vendedor_id !== seller.id) return 'vendedor_id aceptado del body: ' + rows[0].vendedor_id;
      return true;
    });

    // =====================================================================
    // 3. PATCH /:productId
    // =====================================================================
    audit.section('PATCH /:productId (updateProduct)');

    await audit.check('Sin token', () =>
      request(real.baseUrl, 'PATCH', `/api/products/${pPatch}`, {
        body: { nombreProducto: 'Sin token' }
      }), 401);

    await audit.check('UUID inválido', () =>
      request(real.baseUrl, 'PATCH', '/api/products/123', {
        token: tokenSeller,
        body: { nombreProducto: 'UUID invalido' }
      }), 400);

    await audit.check('Producto inexistente', () =>
      request(real.baseUrl, 'PATCH', `/api/products/${randomUuid}`, {
        token: tokenSeller,
        body: { nombreProducto: 'No existe' }
      }), 404);

    await audit.check('Un tercero no puede modificar el producto', () =>
      request(real.baseUrl, 'PATCH', `/api/products/${pPatch}`, {
        token: tokenThird,
        body: { nombreProducto: `HACKED_${suffix}` }
      }), 403, async () => {
      const rows = await raw('SELECT titulo FROM producto WHERE producto_id = ?', [pPatch]);
      if (!rows.length) return 'el producto desapareció';
      if (rows[0].titulo.startsWith('HACKED_')) return 'un tercero modificó el producto';
      return true;
    });

    await audit.check('El dueño actualiza el título', () =>
      request(real.baseUrl, 'PATCH', `/api/products/${pPatch}`, {
        token: tokenSeller,
        body: { nombreProducto: `AUDIT_PRODUCT_PATCHED_${suffix}` }
      }), 200, async (response) => {
      if (response.json?.product?.titulo !== `AUDIT_PRODUCT_PATCHED_${suffix}`) {
        return 'la respuesta no refleja el título nuevo';
      }
      const rows = await raw('SELECT titulo FROM producto WHERE producto_id = ?', [pPatch]);
      if (!rows.length) return 'el producto desapareció';
      if (rows[0].titulo !== `AUDIT_PRODUCT_PATCHED_${suffix}`) return 'BD no actualizada: ' + rows[0].titulo;
      return true;
    });

    await audit.check('El dueño actualiza precio, descripción y categoría', () =>
      request(real.baseUrl, 'PATCH', `/api/products/${pPatch}`, {
        token: tokenSeller,
        body: {
          descripcionProducto: 'Descripcion actualizada por auditoria',
          precioProducto: 199.5,
          categoriaId: otraCategoriaId
        }
      }), 200, async () => {
      const rows = await raw(
        'SELECT descripcion, precio, categoria_id FROM producto WHERE producto_id = ?',
        [pPatch]
      );
      if (!rows.length) return 'el producto desapareció';
      const product = rows[0];
      if (product.descripcion !== 'Descripcion actualizada por auditoria') return 'descripcion=' + product.descripcion;
      if (String(product.precio) !== '199.50') return 'precio=' + product.precio;
      if (product.categoria_id !== otraCategoriaId) return 'categoria_id=' + product.categoria_id;
      return true;
    });

    await audit.check('Body vacío', () =>
      request(real.baseUrl, 'PATCH', `/api/products/${pPatch}`, {
        token: tokenSeller,
        body: {}
      }), 400);

    await audit.check('Precio no numérico', () =>
      request(real.baseUrl, 'PATCH', `/api/products/${pPatch}`, {
        token: tokenSeller,
        body: { precioProducto: 'abc' }
      }), 400);

    await audit.check('No se puede cambiar el vendedor desde el body', () =>
      request(real.baseUrl, 'PATCH', `/api/products/${pPatch}`, {
        token: tokenSeller,
        body: { vendedor_id: third.id }
      }), 200, async () => {
      const rows = await raw('SELECT vendedor_id FROM producto WHERE producto_id = ?', [pPatch]);
      if (!rows.length) return 'el producto desapareció';
      if (rows[0].vendedor_id !== seller.id) return 'vendedor_id cambiado a ' + rows[0].vendedor_id;
      return true;
    });

    // =====================================================================
    // 4. DELETE /:productId
    // =====================================================================
    audit.section('DELETE /:productId (deleteProduct)');

    await audit.check('Sin token', () =>
      request(real.baseUrl, 'DELETE', `/api/products/${pDelete}`), 401);

    await audit.check('UUID inválido', () =>
      request(real.baseUrl, 'DELETE', '/api/products/123', { token: tokenSeller }), 400);

    await audit.check('Producto inexistente', () =>
      request(real.baseUrl, 'DELETE', `/api/products/${randomUuid}`, { token: tokenSeller }), 404);

    await audit.check('Un tercero no puede eliminar el producto', () =>
      request(real.baseUrl, 'DELETE', `/api/products/${pDelete}`, { token: tokenThird }), 403, async () => {
      const rows = await raw('SELECT producto_id FROM producto WHERE producto_id = ?', [pDelete]);
      return rows.length ? true : 'un tercero eliminó el producto';
    });

    await audit.check('El dueño elimina su producto', () =>
      request(real.baseUrl, 'DELETE', `/api/products/${pDelete}`, { token: tokenSeller }), 200, async () => {
      const rows = await raw('SELECT producto_id FROM producto WHERE producto_id = ?', [pDelete]);
      return rows.length === 0 ? true : 'el producto sigue en la base de datos';
    });

    await audit.check('Eliminar dos veces devuelve 404', () =>
      request(real.baseUrl, 'DELETE', `/api/products/${pDelete}`, { token: tokenSeller }), 404);

    await audit.check('El dueño elimina su producto (segundo producto)', () =>
      request(real.baseUrl, 'DELETE', `/api/products/${pDeleteTwice}`, { token: tokenSeller }), 200, async () => {
      const rows = await raw('SELECT producto_id FROM producto WHERE producto_id = ?', [pDeleteTwice]);
      return rows.length === 0 ? true : 'el producto sigue en la base de datos';
    });

    // =====================================================================
    // 5. GET / (búsqueda / listado)
    // =====================================================================
    audit.section('GET / (validateSearchByFilterProducts + searchProducts)');

    await audit.check('Listado sin filtros', () =>
      request(real.baseUrl, 'GET', '/api/products'), 200, (response) => {
      const list = listOfProducts(response.json);
      if (!list) return 'la respuesta no contiene un array de productos';
      if (!ids(list).includes(pAlpha)) return 'no incluye un producto activo';
      if (list.some((product) => product.estado_publi !== 'activo')) return 'incluye productos no activos';
      return true;
    });

    await audit.check('Filtro por texto (solo activos)', () =>
      request(real.baseUrl, 'GET', `/api/products?textoQueBuscaUsuario=${encodeURIComponent(tituloAlpha)}`), 200, (response) => {
      const list = listOfProducts(response.json);
      if (!list) return 'la respuesta no contiene un array de productos';
      if (!ids(list).includes(pAlpha)) return 'no encuentra el producto buscado';
      if (ids(list).includes(pBeta)) return 'devuelve productos que no coinciden';
      return true;
    });

    await audit.check('Filtro por texto no devuelve productos vendidos', () =>
      request(real.baseUrl, 'GET', `/api/products?textoQueBuscaUsuario=${encodeURIComponent(`AUDIT_PRODUCT_SOLD_${suffix}`)}`), 200, (response) => {
      const list = listOfProducts(response.json);
      if (!list) return 'la respuesta no contiene un array de productos';
      if (ids(list).includes(pSold)) return 'devuelve un producto vendido';
      return true;
    });

    await audit.check('Filtro por categoría', () =>
      request(real.baseUrl, 'GET', `/api/products?categoriaId=${categoriaId}`), 200, (response) => {
      const list = listOfProducts(response.json);
      if (!list) return 'la respuesta no contiene un array de productos';
      if (!ids(list).includes(pAlpha)) return 'no devuelve productos de la categoría';
      return true;
    });

    await audit.check('Filtro por precio máximo', () =>
      request(real.baseUrl, 'GET', '/api/products?maximoPrecio=150'), 200, (response) => {
      const list = listOfProducts(response.json);
      if (!list) return 'la respuesta no contiene un array de productos';
      if (list.some((product) => Number(product.precio) > 150)) return 'devuelve productos por encima del precio máximo';
      if (!ids(list).includes(pAlpha)) return 'no devuelve el producto dentro del rango';
      return true;
    });

    await audit.check('Filtro aceptaTransaccion=true', () =>
      request(real.baseUrl, 'GET', '/api/products?aceptaTransaccion=true'), 200, (response) => {
      const list = listOfProducts(response.json);
      if (!list) return 'la respuesta no contiene un array de productos';
      if (list.some((product) => product.acepta_trueque !== true)) return 'devuelve productos que no aceptan trueque';
      if (ids(list).includes(pBeta)) return 'incluye el producto que no acepta trueque';
      return true;
    });

    await audit.check('Filtro aceptaTransaccion=false', () =>
      request(real.baseUrl, 'GET', '/api/products?aceptaTransaccion=false'), 200, (response) => {
      const list = listOfProducts(response.json);
      if (!list) return 'la respuesta no contiene un array de productos';
      if (list.some((product) => product.acepta_trueque !== false)) return 'devuelve productos que aceptan trueque';
      if (!ids(list).includes(pBeta)) return 'no incluye el producto que no acepta trueque';
      return true;
    });

    await audit.check('Filtro combinado', () =>
      request(real.baseUrl, 'GET', `/api/products?textoQueBuscaUsuario=${encodeURIComponent(tituloAlpha)}&categoriaId=${categoriaId}&maximoPrecio=150&aceptaTransaccion=true`), 200, (response) => {
      const list = listOfProducts(response.json);
      if (!list) return 'la respuesta no contiene un array de productos';
      if (!ids(list).includes(pAlpha)) return 'no devuelve el producto que cumple todos los filtros';
      return true;
    });

    await audit.check('Categoría con formato inválido', () =>
      request(real.baseUrl, 'GET', '/api/products?categoriaId=abc'), 400);

    await audit.check('Precio máximo no numérico', () =>
      request(real.baseUrl, 'GET', '/api/products?maximoPrecio=abc'), 400);

    await audit.check('Precio máximo negativo', () =>
      request(real.baseUrl, 'GET', '/api/products?maximoPrecio=-1'), 400);

    await audit.check('Latitud/longitud fuera de rango', () =>
      request(real.baseUrl, 'GET', '/api/products?latitud=999&longitud=999'), 400);

    await audit.check('Búsqueda con coordenadas y radio', () =>
      request(real.baseUrl, 'GET', `/api/products?latitud=${MADRID.latitud}&longitud=${MADRID.longitud}&radio=5`), 200, (response) => {
      const list = listOfProducts(response.json);
      if (!list) return 'la respuesta no contiene un array de productos';
      if (!ids(list).includes(pAlpha)) return 'no devuelve el producto que está en el radio';
      if (ids(list).includes(pBeta)) return 'devuelve el producto de Barcelona estando a 5 km de Madrid';
      if (list.some((product) => typeof product.distanciaKilometros !== 'number')) {
        return 'los productos no incluyen distanciaKilometros';
      }
      return true;
    });
  } catch (error) {
    audit.fatal(error);
  } finally {
    const cleanupErrors = await cleanup(fixtures);
    for (const error of cleanupErrors) {
      audit.fail('Limpieza de datos temporales', 'sin errores', 'ERROR', error);
    }
    if (real) await real.close();
  }

  process.exit(audit.finish());
})();
