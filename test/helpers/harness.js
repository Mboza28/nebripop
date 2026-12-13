/*
 * Harness compartido por las suites de auditoría.
 *
 * - Arranca el app real de Express en un puerto libre.
 * - Hace peticiones HTTP con cookies/JWT reales y timeout configurable.
 * - Crea fixtures reales en MySQL y las limpia al terminar.
 * - Imprime PASS/FAIL y un resumen final; escribe el mismo contenido en un log
 *   si la variable de entorno TEST_LOG_FILE está definida (lo hace test/run.js).
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const app = require('../../app');
const sequelize = require('../../src/bbdd/conect');
const {
  Usuario,
  Categoria,
  Producto,
  ImagenProducto,
  Transaccion,
  PuntoEncuentro
} = require('../../src/models/asociaciones');

const AUTH_MIDDLEWARE = path.join(__dirname, '../../src/middlewares/auth.middleware.js');
const SECRET = fs.readFileSync(AUTH_MIDDLEWARE, 'utf8').match(/secret_jwt\s*=\s*'([^']*)'/)[1];

const PASSWORD = 'Password123!';
const LOG_FILE = process.env.TEST_LOG_FILE || null;
const SUMMARY_FILE = process.env.TEST_SUMMARY_FILE || null;

if (LOG_FILE) fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true });

function writeLog(text) {
  if (!LOG_FILE) return;
  try {
    fs.appendFileSync(LOG_FILE, text + '\n');
  } catch {
    /* el log nunca debe tumbar la suite */
  }
}

function log(line = '') {
  console.log(line);
  writeLog(line);
}

// La app loguea los 500 con console.error. En consola mostramos solo la primera
// línea (para que los PASS/FAIL se lean bien) y el stack completo va al log.
const originalConsoleError = console.error;
console.error = (...args) => {
  const text = args.map((a) => (a && a.stack ? a.stack : String(a))).join('\n');
  writeLog(`\n[stderr] ${text}`);
  originalConsoleError('[stderr] ' + text.split('\n')[0]);
};

// --------------------------------------------------------------------------
// Resultados
// --------------------------------------------------------------------------
class Audit {
  constructor(suite) {
    this.suite = suite;
    this.results = [];
    this.startedAt = Date.now();
  }

  section(title) {
    log(`\n=== ${title} ===`);
  }

  add(ok, name, expected, got, detail) {
    const result = {
      name,
      ok,
      expected: String(expected),
      got: String(got),
      detail: detail ? String(detail).slice(0, 400) : ''
    };
    this.results.push(result);
    log(
      `${ok ? 'PASS' : 'FAIL'} | ${name} | esperado ${result.expected} | obtenido ${result.got}` +
        (result.detail ? ` | ${result.detail}` : '')
    );
  }

  fail(name, expected, got, detail) {
    this.add(false, name, expected, got, detail);
  }

  fatal(error) {
    this.add(false, 'ERROR FATAL DE LA SUITE', '-', 'ERROR', error && error.message ? error.message : String(error));
    if (error && error.stack) writeLog(error.stack);
  }

  async check(name, fn, expected, predicate) {
    const expectedList = Array.isArray(expected) ? expected : [expected];
    const expectedLabel = expectedList.join('|');

    let response;
    try {
      response = await fn();
    } catch (error) {
      this.add(false, name, expectedLabel, 'ERROR', error.message);
      return null;
    }

    if (response && response.timedOut) {
      this.add(false, name, expectedLabel, 'TIMEOUT', `sin respuesta en ${response.timeoutMs}ms`);
      return response;
    }

    let ok = expectedList.includes(response.status);
    let detail = describeResponse(response);

    // Si la ruta "tiene éxito" inesperadamente, ejecutamos el predicado igualmente
    // para dejar constancia del efecto real en la base de datos.
    if (predicate && (ok || response.status === 200)) {
      let predicateResult;
      try {
        predicateResult = await predicate(response);
      } catch (error) {
        predicateResult = `predicado error: ${error.message}`;
      }
      if (predicateResult !== true) {
        ok = false;
        detail = typeof predicateResult === 'string' ? predicateResult : 'predicado no cumplido';
      }
    }

    this.add(ok, name, expectedLabel, response.status, detail);
    return response;
  }

  finish() {
    const passed = this.results.filter((r) => r.ok).length;
    const failed = this.results.filter((r) => !r.ok);
    const duration = ((Date.now() - this.startedAt) / 1000).toFixed(1);

    log(`\nRESUMEN [${this.suite}]: ${passed} PASS / ${failed.length} FAIL / ${this.results.length} TOTAL (${duration}s)`);

    if (failed.length) {
      log('\nFALLOS:');
      for (const failure of failed) {
        log(`- ${failure.name} | esperado ${failure.expected} | obtenido ${failure.got} | ${failure.detail}`);
      }
    }

    if (SUMMARY_FILE) {
      try {
        fs.writeFileSync(
          SUMMARY_FILE,
          JSON.stringify(
            {
              suite: this.suite,
              total: this.results.length,
              passed,
              failed: failed.length,
              durationSeconds: Number(duration),
              failures: failed
            },
            null,
            2
          )
        );
      } catch {
        /* el resumen nunca debe tumbar la suite */
      }
    }

    return failed.length === 0 ? 0 : 1;
  }
}

function describeResponse(response) {
  const body = response.json !== undefined ? response.json : response.text;
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  return (text || '').replace(/\s+/g, ' ').slice(0, 180);
}

// --------------------------------------------------------------------------
// HTTP
// --------------------------------------------------------------------------
async function request(baseUrl, method, routePath, { token, body, timeoutMs = 5000 } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Cookie = `nebripop_token=${token}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const startedAt = Date.now();

  try {
    const response = await fetch(baseUrl + routePath, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal
    });

    const text = await response.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      json = text;
    }

    return {
      status: response.status,
      json,
      text,
      timedOut: false,
      ms: Date.now() - startedAt
    };
  } catch (error) {
    if (error.name === 'AbortError') {
      return {
        status: null,
        json: null,
        text: '',
        timedOut: true,
        timeoutMs,
        ms: Date.now() - startedAt
      };
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

// --------------------------------------------------------------------------
// Servidores
// --------------------------------------------------------------------------
async function listenApp(expressApp) {
  const server = await new Promise((resolve, reject) => {
    const instance = expressApp.listen(0, '127.0.0.1', () => resolve(instance));
    instance.on('error', reject);
  });

  return {
    baseUrl: `http://127.0.0.1:${server.address().port}`,
    server,
    async close() {
      if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
    }
  };
}

async function startApp() {
  await sequelize.authenticate();
  const handle = await listenApp(app);
  return {
    ...handle,
    async close() {
      await handle.close();
      await sequelize.close();
    }
  };
}

// --------------------------------------------------------------------------
// Base de datos / fixtures
// --------------------------------------------------------------------------
async function raw(sql, replacements) {
  const [rows] = await sequelize.query(sql, { replacements });
  return rows;
}

function placeholders(values) {
  return values.map(() => '?').join(',');
}

async function makeUser(prefix, estado = 'activo') {
  const id = crypto.randomUUID();
  const suffix = `${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
  const nombre = `${prefix}_${suffix}`.slice(0, 50);
  const email = `${prefix}.${suffix}@example.test`;

  await Usuario.create({
    usuario_id: id,
    email,
    nombre_usuario: nombre,
    hash: await bcrypt.hash(PASSWORD, 10),
    estado
  });

  return { id, email, nombre, password: PASSWORD };
}

async function makeCategory(prefix = 'AUDIT_CATEGORY') {
  const id = crypto.randomUUID();
  await Categoria.create({ categoria_id: id, nombre: `${prefix}_${id}` });
  return id;
}

async function makeProduct(sellerId, categoriaId, overrides = {}) {
  const id = crypto.randomUUID();
  await Producto.create({
    producto_id: id,
    titulo: `AUDIT_PRODUCT_${id.slice(0, 8)}`,
    descripcion: 'Producto temporal de auditoria',
    precio: 100,
    estado_publi: 'activo',
    acepta_trueque: true,
    vendedor_id: sellerId,
    categoria_id: categoriaId,
    latitud: 0,
    longitud: 0,
    ...overrides
  });
  return id;
}

async function makeImage(productoId, url, orden) {
  const id = crypto.randomUUID();
  await ImagenProducto.create({ imagen_id: id, producto_id: productoId, url, orden });
  return id;
}

async function makeTransaction({
  comprador_id,
  vendedor_id,
  producto_id,
  tipo = 'compra',
  precio = 0,
  estado = 'pendiente',
  producto_trueque_id = null,
  punto_encuentro_id = null
}) {
  const id = crypto.randomUUID();
  await Transaccion.create({
    transaccion_id: id,
    comprador_id,
    vendedor_id,
    producto_id,
    producto_trueque_id,
    punto_encuentro_id,
    tipo,
    precio_final: precio,
    estado
  });
  return id;
}

async function makePoint(nombre = 'Punto de auditoria') {
  const id = crypto.randomUUID();
  await PuntoEncuentro.create({
    punto_encuentro_id: id,
    nombre,
    direccion: 'Calle de auditoria 1',
    latitud: 40,
    longitud: -3
  });
  return id;
}

function signToken(usuarioId, options = { expiresIn: '1h' }) {
  return jwt.sign({ sub: usuarioId }, SECRET, options);
}

// --------------------------------------------------------------------------
// Limpieza
// --------------------------------------------------------------------------
async function cleanup(fixtures = {}) {
  const errors = [];
  const userIds = fixtures.userIds || [];
  const productIds = new Set(fixtures.productIds || []);
  const puntoIds = fixtures.puntoIds || [];
  const categoryIds = fixtures.categoryIds || [];
  const transactionIds = new Set(fixtures.transactionIds || []);

  const step = async (label, fn) => {
    try {
      await fn();
    } catch (error) {
      errors.push(`${label}: ${error.message}`);
    }
  };

  await step('buscar transacciones de los usuarios', async () => {
    if (!userIds.length) return;
    const ph = placeholders(userIds);
    const rows = await raw(
      `SELECT transaccion_id FROM transaccion WHERE comprador_id IN (${ph}) OR vendedor_id IN (${ph})`,
      [...userIds, ...userIds]
    );
    for (const row of rows) transactionIds.add(row.transaccion_id);
  });

  const txIds = [...transactionIds];

  await step('facturas', async () => {
    if (txIds.length) await raw(`DELETE FROM factura WHERE transaccion_id IN (${placeholders(txIds)})`, txIds);
  });

  await step('reembolsos', async () => {
    if (txIds.length) await raw(`DELETE FROM reembolso WHERE transaccion_id IN (${placeholders(txIds)})`, txIds);
  });

  await step('valoraciones', async () => {
    const conditions = [];
    const replacements = [];
    if (txIds.length) {
      conditions.push(`transaccion_id IN (${placeholders(txIds)})`);
      replacements.push(...txIds);
    }
    if (userIds.length) {
      conditions.push(`evaluado_id IN (${placeholders(userIds)})`);
      replacements.push(...userIds);
      conditions.push(`evaluador_id IN (${placeholders(userIds)})`);
      replacements.push(...userIds);
    }
    if (conditions.length) {
      await raw(`DELETE FROM valoracion WHERE ${conditions.join(' OR ')}`, replacements);
    }
  });

  await step('transacciones', async () => {
    if (txIds.length) await raw(`DELETE FROM transaccion WHERE transaccion_id IN (${placeholders(txIds)})`, txIds);
  });

  // Recoge también productos creados por la propia suite (p. ej. POST /create)
  // aunque el test no llegue a registrarlos en fixtures.
  await step('buscar productos de los usuarios', async () => {
    if (!userIds.length) return;
    const rows = await raw(
      `SELECT producto_id FROM producto WHERE vendedor_id IN (${placeholders(userIds)})`,
      userIds
    );
    for (const row of rows) productIds.add(row.producto_id);
  });

  const imagesForProducts = [...productIds];

  await step('imagenes de producto', async () => {
    if (imagesForProducts.length) {
      await raw(
        `DELETE FROM imagenproducto WHERE producto_id IN (${placeholders(imagesForProducts)})`,
        imagesForProducts
      );
    }
  });

  await step('productos', async () => {
    if (productIds.size) {
      const ids = [...productIds];
      await raw(`DELETE FROM producto WHERE producto_id IN (${placeholders(ids)})`, ids);
    }
  });

  await step('puntos de encuentro', async () => {
    if (puntoIds.length) {
      await raw(`DELETE FROM punto_encuentro WHERE punto_encuentro_id IN (${placeholders(puntoIds)})`, puntoIds);
    }
  });

  await step('usuarios', async () => {
    if (userIds.length) await raw(`DELETE FROM usuario WHERE usuario_id IN (${placeholders(userIds)})`, userIds);
  });

  await step('categorias', async () => {
    if (categoryIds.length) await raw(`DELETE FROM categoria WHERE categoria_id IN (${placeholders(categoryIds)})`, categoryIds);
  });

  return errors;
}

module.exports = {
  Audit,
  request,
  startApp,
  listenApp,
  raw,
  placeholders,
  makeUser,
  makeCategory,
  makeProduct,
  makeImage,
  makeTransaction,
  makePoint,
  signToken,
  cleanup,
  log
};
