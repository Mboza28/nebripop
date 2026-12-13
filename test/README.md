# Tests de auditoría de rutas

Suites que comprueban, contra la API real y una base de datos MySQL real, las
rutas de **transactions** y **products**. No son tests unitarios: arrancan
`app.js`, firman JWT reales, crean datos temporales en la BBDD, hacen peticiones
HTTP y comprueban tanto el status como el efecto en la base de datos.

> **Aviso:** las suites escriben en la BBDD configurada en `src/bbdd/conect.js`
> (la misma que usa la app). Al terminar eliminan sus usuarios, productos,
> transacciones, facturas, puntos y categorías temporales. Úsalas contra una
> BBDD de desarrollo/local, **nunca contra producción**.

---

## Requisitos

1. Node.js 18 o superior (`fetch` nativo).
2. Dependencias instaladas (`pnpm install`).
3. MySQL arrancado y la BBDD del proyecto accesible con la configuración que ya
   usa la app.
4. La BBDD debe tener las tablas creadas y, al menos, una categoría si vas a
   probar la creación de productos (las suites crean sus propias categorías).

---

## Cómo ejecutarlas

```bash
# Todas las suites
pnpm test

# Solo transacciones
pnpm test:transactions

# Solo productos
pnpm test:products

# Equivalente sin pnpm
node test/run.js
node test/run.js transactions
node test/run.js products
```

Cada suite se ejecuta en un proceso independiente y usa un puerto libre
aleatorio, así que no hace falta parar el servidor de desarrollo ni preocuparse
por el puerto 3000.

---

## Cómo leer la salida

Cada caso imprime una línea:

```text
PASS | Comprador confirma la compra | esperado 200 | obtenido 200 | {...}
FAIL | Producto ya vendido | esperado 400|404|409 | obtenido 200 | compra creada sobre producto vendido
```

- **PASS**: la ruta cumple lo esperado.
- **FAIL**: la ruta **no** cumple lo esperado. El test no está mal; el fallo
  describe el comportamiento real.
- **esperado**: status o efecto correcto según el contrato de la API.
- **obtenido**: status real devuelto por la API. `TIMEOUT` significa que la
  petición no respondió en el tiempo máximo (la ruta se quedó colgada).
- **detalle**: cuerpo de la respuesta o comprobación extra en BBDD (por ejemplo,
  «el producto sigue en la base de datos»).

Al final de cada suite:

```text
RESUMEN [transactions]: 71 PASS / 24 FAIL / 95 TOTAL (3.9s)

FALLOS:
- Nombre del caso | esperado X | obtenido Y | detalle
- ...
```

Y al final del lanzador, un resumen global:

```text
transactions    71 PASS /  24 FAIL /  95 TOTAL  [CON FALLOS]
products        17 PASS /  26 FAIL /  43 TOTAL  [CON FALLOS]

88 PASS / 50 FAIL / 138 TOTAL
```

### Logs

Cada ejecución crea en `test/logs/`:

- `<fecha>-<suite>.log`: salida completa, incluidos stacks de errores del
  servidor (las líneas `[stderr]`).
- `<fecha>-<suite>.json`: resumen por suite con todos los fallos.
- `<fecha>-summary.json`: resumen global de la ejecución.

La carpeta `test/logs/` está ignorada por git. Los `.log` son lo que hay que
adjuntar cuando se reporte un fallo.

### Códigos de salida

- `0`: todas las suites pasaron.
- `1`: hubo al menos un FAIL (o falló una suite).
- `2`: uso incorrecto (suite desconocida o Node demasiado antiguo).

Como hoy hay bugs conocidos, `pnpm test` terminará con código `1`. Eso es
esperado; no significa que la suite esté rota.

---

## Estructura

```text
test/
  helpers/harness.js     # arranque de app, peticiones, fixtures, cleanup, PASS/FAIL
  transactions.test.js   # auditoría de /api/transactions
  products.test.js       # auditoría de /api/products
  run.js                 # lanzador + resumen global
  logs/                  # logs generados (ignorados por git)
```

Cada suite:

1. Arranca `app.js` en un puerto libre.
2. Crea usuarios, categorías, productos, puntos y transacciones temporales.
3. Ejecuta los casos y comprueba status + BBDD.
4. En `finally`, borra todo lo creado (aunque un test falle).
5. Escribe el resumen y termina con código 0/1.

La suite de transacciones levanta además una segunda app Express temporal que
monta `confirmPurchase` y `rejectPurchase` en la ruta correcta. Así se puede
auditar la lógica de esos controladores aunque hoy las rutas reales estén mal
registradas.

---

## Cobertura actual

### `transactions.test.js` (95 casos)

- Autenticación en todas las rutas protegidas: sin token, token inválido,
  caducado, usuario inexistente y usuario suspendido.
- `POST /buy`: validaciones, suplantación de identidad, vendedor que no coincide
  con el producto, producto vendido, autocompra.
- `PUT /barter`: que el endpoint responda (hoy se queda colgado).
- `POST /barter/offer`: alta válida y validaciones de propiedad/estado.
- `PATCH /:id/confirmBarterOffer` y `rejectBarterOffer`: permisos, doble
  respuesta, tipo de transacción.
- `GET /viewTransactions`: solo devuelve transacciones propias.
- `GET /:id/viewTransactionsDetails`: participantes, ajenos, 404, includes.
- `POST /:id/invoice`: comprador, vendedor, tercero, duplicados.
- `PUT /:id/meeting-point`: UUIDs, permisos, estados cerrados, actualización.
- Routing real de `confirmPurchase` / `rejectPurchase`.
- Lógica de `confirmPurchase` / `rejectPurchase` con la ruta corregida.

### `products.test.js` (43 casos)

- Autenticación de `GET /me`.
- `GET /me`: solo productos propios e imágenes ordenadas.
- `POST /create`: alta válida, campos obligatorios, categoría inexistente,
  precio, longitudes, vendedor tomado del token.
- `PATCH /:productId`: UUID, 404, permisos, actualización real en BBDD,
  body vacío, precio inválido, no cambiar vendedor.
- `DELETE /:productId`: UUID, 404, permisos, borrado real, doble borrado.
- `GET /`: listado y filtros por texto, categoría, precio, trueque, coordenadas
  y radio; parámetros inválidos.

---

## Fallos conocidos que detectan las suites

Los números son los de la última ejecución (13/12/2026). Si alguien corrige
código, los PASS subirán y los FAIL bajarán.

### Bloqueantes

| Ruta | Problema |
|---|---|
| `PATCH /transactions/:id/confirmPurchase` | La ruta real está registrada como `:id/confirmPruchase` (sin `/` inicial y con typo): siempre 404. |
| `PATCH /transactions/:id/rejectPurchase` | Registrada sin `/` inicial: siempre 404. |
| `PUT /transactions/barter` | `startBarterOffer` está vacía: la petición se queda colgada (TIMEOUT). |
| `POST /products/create` | `authRol` se pasa sin invocar: la petición se queda colgada (TIMEOUT), con o sin token. |

### Seguridad / lógica

| Ruta | Problema |
|---|---|
| `POST /transactions/buy` | Se fía de `comprador_id`/`vendedor_id` del body: permite suplantación, vendedor que no es el dueño, comprar productos vendidos y autocompra. |
| `POST /transactions/barter/offer` | No valida producto propio, `acepta_trueque`, estado `activo` ni que el producto ofrecido sea del usuario. |
| `PATCH .../confirmBarterOffer` | No comprueba `tipo === 'trueque'`: puede aceptar una compra. |
| `PATCH .../rejectBarterOffer` | No comprueba `tipo === 'trueque'`: puede cancelar una compra. |
| `POST /transactions/:id/invoice` | Condición de participante con `||` en vez de `&&`: comprador y vendedor reciben 400; solo funciona comprador == vendedor. Además permite facturas duplicadas. |
| `PATCH .../confirmPurchase` | No comprueba que quien confirma sea el comprador ni que sea una compra: un tercero puede completarla y un trueque puede marcarse como vendido. |
| `PATCH .../confirmPurchase` | Devuelve 404 en vez de 400 si falta el importe, y la respuesta contiene el estado anterior (`pendiente`). |
| `PATCH .../rejectPurchase` | No comprueba el tipo: puede cancelar un trueque por la ruta de compras. |
| `DELETE /products/:productId` | Compara `product.usuario_id` (no existe; es `vendedor_id`): el dueño siempre recibe 403. |
| `PATCH /products/:productId` | El middleware exige todos los campos y responde 400 aunque solo se quiera cambiar uno; el controlador usa `producto.userId` y `updateData.lenght` (typos). |
| `GET /products` | La ruta no monta `searchProducts`; el middleware exige categoría y precio máximo, y termina con `next(error)` sin `error`: 400/500. |

### Esquema

- `transaccion.precio_final` es `NOT NULL` en BBDD aunque el modelo lo declara
  `allowNull: true`. Con `sql_mode` no estricto MySQL guarda `0.00`, pero en un
  entorno estricto fallaría.
- `factura.transaccion_id` no es `UNIQUE`: se pueden crear facturas duplicadas.
- `sql_mode` sin `STRICT_TRANS_TABLES` oculta columnas `NOT NULL` sin valor.

---

## Añadir un caso nuevo

Dentro de una suite, usa `audit.check`:

```js
await audit.check(
  'Nombre del caso',
  () => request(real.baseUrl, 'GET', '/api/products', { token }),
  200,                        // status esperado (número o array de números)
  (response) => {             // comprobación opcional de respuesta/BBDD
    if (!response.json.ok) return 'respuesta sin ok';
    return true;              // true = PASS; string = motivo del FAIL
  }
);
```

Helpers disponibles en `test/helpers/harness.js`:

- `makeUser(prefix, estado)`, `makeCategory`, `makeProduct`, `makeImage`,
  `makeTransaction`, `makePoint`.
- `signToken(usuarioId, opciones)`.
- `raw(sql, replacements)` para consultas directas.
- `cleanup(fixtures)` para borrar todo lo temporal.

Añade siempre los IDs creados a `fixtures` (`userIds`, `productIds`,
`transactionIds`, `puntoIds`, `categoryIds`) para que el `finally` los elimine.

---

## Problemas habituales

| Síntoma | Causa / solución |
|---|---|
| `SequelizeConnectionRefusedError` | MySQL no está arrancado o la configuración de `src/bbdd/conect.js` no es correcta. |
| Todos los `POST /products/create` dan `TIMEOUT` | Es un bug real de la ruta (`authRol` sin invocar), no un problema de la suite. |
| `Table '...' doesn't exist` | Falta ejecutar las migraciones/sync de la BBDD. |
| Los tests dejan datos | Revisa el bloque `FALLOS` por si el paso de limpieza falló; el detalle indica la tabla. |
| `pnpm test` sale con código 1 | Hay FAIL. Abre el log y busca las líneas `FAIL`. |
