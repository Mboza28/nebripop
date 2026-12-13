# Reauditoría técnica de NebriPop

- **Fecha:** 2026-12-13
- **Repositorio:** `NebriPop/nebripop` — rama `main` — commit `9962194`
- **Base de datos auditada:** `nebripop_bd` real (MariaDB 10.4.32)
- **Entorno:** Windows, Node.js `v26.10.0`, Sequelize `6.37.8`, pnpm `12.18.0`
- **Alcance:** esquema real, modelos, asociaciones, queries, controladores, middlewares, rutas, validaciones y comportamiento HTTP con casos válidos e inválidos.
- **Naturaleza:** auditoría de solo lectura. No se modificó `src/`, `app.js` ni el esquema. No se corrigió ningún defecto.
- **Informe anterior:** se conserva sin cambios en `test/AUDIT_REPORT.md` como histórico.

---

## 1. Confirmación de la base de datos

Antes de ejecutar las pruebas se verificó que la base de datos estaba recreada y utilizable:

| Comprobación | Resultado |
|---|---|
| Tablas presentes | **17/17** (`usuario`, `categoria`, `producto`, `imagenproducto`, `transaccion`, `punto_encuentro`, `factura`, `reembolso`, `valoracion`, `ticketsoporte`, `conversacion`, `mensaje`, `notificacion`, `logro`, `usuario_logro`, `bloqueo`, `favorito`) |
| Motor y collation | Todas InnoDB, `utf8mb4_general_ci` |
| Filas al inicio | **0** en las 17 tablas |
| Filas al final | **0** en las 17 tablas |
| `lower_case_table_names` | `1` |
| `sql_mode` | `IGNORE_SPACE,NO_ZERO_IN_DATE,NO_ZERO_DATE,NO_ENGINE_SUBSTITUTION` (sin `STRICT_TRANS_TABLES`) |
| `SHOW CREATE TABLE` | Revisado en tablas sensibles (`producto`, `transaccion`, `conversacion`, `bloqueo`, `notificacion`, `usuario`) |
| Suite de esquema | **134 comprobaciones: 129 PASS / 5 FAIL** |

**Conclusión:** la base está recreada correctamente a nivel de tablas, motores, columnas, claves y relaciones. Las 5 desviaciones de esquema se detallan en el apartado 3.1.

---

## 2. Resumen de resultados

Se ejecutaron **406 comprobaciones** contra la aplicación real y la base real: **377 PASS / 29 FAIL (92,9 %)**.

| Suite | Comprobaciones | PASS | FAIL |
|---|---:|---:|---:|
| Esquema real vs modelos | 134 | 129 | 5 |
| HTTP A (salud, auth, usuarios, categorías, productos, favoritos) | 126 | 117 | 9 |
| HTTP B (transacciones, factura, chat, notificaciones, soporte, puntos) | 142 | 128 | 14 |
| Comprobaciones puntuales adicionales | 4 | 3 | 1 |
| **Total** | **406** | **377** | **29** |

Distribución de las suites HTTP:

| Área | PASS | FAIL |
|---|---:|---:|
| Salud, 404 y middleware de autenticación | 6 | 0 |
| Registro | 8 | 0 |
| Login / logout | 8 | 0 |
| Recuperación de contraseña | 8 | 1 |
| Categorías | 3 | 1 |
| Perfiles de usuario | 7 | 1 |
| Modificación de perfil | 11 | 0 |
| Bloqueos | 11 | 2 |
| Logros y baja de cuenta | 4 | 0 |
| Listado y filtros de productos | 14 | 0 |
| Alta, modificación y borrado de productos | 24 | 4 |
| Favoritos | 13 | 0 |
| Trueque | 13 | 4 |
| Compra | 5 | 6 |
| Factura | 3 | 2 |
| Consulta de transacciones | 6 | 0 |
| Punto de encuentro de la transacción | 9 | 0 |
| Chat | 23 | 2 |
| Notificaciones | 20 | 0 |
| Soporte | 24 | 0 |
| Puntos de encuentro | 25 | 0 |

Los módulos de **notificaciones (20/20), soporte (24/24), puntos de encuentro (25/25), consulta de transacciones (6/6), favoritos (13/13) y filtros de productos (14/14)** superan todas sus comprobaciones.

---

## 3. Hallazgos

### 3.1. Esquema y modelos

#### H-01 — CRÍTICO: `UNIQUE` globales en `transaccion`

`src/models/Transaccion.js:10-44` declara `unique: true` en `comprador_id`, `vendedor_id`, `producto_id` y `estado`. La base materializa esos UNIQUE individuales:

```
UNIQUE KEY comprador_id (comprador_id)
UNIQUE KEY vendedor_id  (vendedor_id)
UNIQUE KEY producto_id  (producto_id)
UNIQUE KEY estado      (estado)
```

Consecuencia: **solo puede existir una transacción por comprador, una por vendedor, una por producto y una por estado en toda la base**. No puede haber dos compras pendientes simultáneas, ni una compra y un trueque pendientes a la vez, ni histórico de transacciones de un mismo usuario.

Evidencia HTTP:
- La segunda compra pendiente devuelve **409** con «Ya existe un registro con un valor único duplicado».
- La suite histórica `pnpm test` ni siquiera puede crear sus fixtures: falla al insertar la segunda transacción (`Validation error`) y termina con **0 PASS / 2 FAIL**.

**Corrección recomendada:** eliminar esos UNIQUE individuales. Si se necesita una regla de negocio, aplicarla con índices compuestos o con lógica condicional (por ejemplo, una sola transacción activa por producto), nunca con un UNIQUE global sobre `estado`.

#### H-02 — CRÍTICO: `UNIQUE` globales en `conversacion`

`src/models/Conversacion.js:8-24` declara `unique: true` en `comprador_id` y `producto_id`.

Consecuencia: **un comprador solo puede tener una conversación en toda la plataforma y un producto solo puede tener una conversación**. El chat no escala ni permite hablar con varios vendedores o sobre varios productos.

Evidencia HTTP:
- Segundo producto del mismo comprador → **409**.
- Mismo producto con otro comprador → **409**.

**Corrección recomendada:** UNIQUE compuesto `(comprador_id, vendedor_id, producto_id)` o, al menos, `(comprador_id, producto_id)`.

#### H-03 — ALTO: `UNIQUE` globales en `bloqueo`

`src/models/Bloqueo.js:8-19` declara `unique: true` en `usuario_id` y `usuario_bloqueado_id`.

Consecuencia: **un usuario solo puede bloquear a una persona y solo puede ser bloqueado por una persona**. El segundo bloqueo sempre devuelve 409.

Evidencia HTTP:
- Bloquear a un segundo usuario → **409**.
- Ser bloqueado por un segundo usuario → **409**.

**Corrección recomendada:** UNIQUE compuesto `(usuario_id, usuario_bloqueado_id)`.

#### H-04 — MEDIO: desviaciones detectadas por la suite de esquema (5 FAIL)

| Comprobación | Esperado | Obtenido |
|---|---|---|
| `UsuarioLogro`: UNIQUE individual declarado | índice único de una columna | falta en `usuario_id`, `logro_id` |
| `UsuarioLogro`: índices duplicados | sin duplicados | dos índices `(usuario_id, logro_id)` |
| `Favorito`: UNIQUE individual declarado | índice único de una columna | falta en `usuario_id`, `producto_id` |
| `Favorito`: índices duplicados | sin duplicados | dos índices `(usuario_id, producto_id)` |
| `producto(estado_publi)` | índice existente | **no existe** |

En `Favorito` y `UsuarioLogro` el modelo declara UNIQUE individual **y** un índice compuesto; la base solo creó el compuesto (duplicado). El comportamiento de favoritos funciona porque el UNIQUE individual no llegó a existir, pero el modelo y el esquema no coinciden.

Además, la inspección estática de `information_schema` revela otros UNIQUE no deseados en modelos sin endpoint HTTP actual:

- `valoracion.evaluador_id`: un usuario solo podría emitir **una valoración en toda su vida**.
- `imagenproducto.producto_id`: un producto solo podría tener **una imagen**, pese a que la asociación es `hasMany`.
- `categoria.nombre`: impide repetir nombre de categoría en ramas distintas.

**Corrección recomendada:** UNIQUE compuesto en `favorito`/`usuario_logro`, eliminar el UNIQUE de `valoracion.evaluador_id` e `imagenproducto.producto_id`, y añadir índice no único en `producto(estado_publi)`.

---

### 3.2. Autenticación y seguridad

#### H-05 — CRÍTICO: el token de sesión sirve para restablecer la contraseña

`src/controllers/auth.controller.js:12` y `src/middlewares/auth.middleware.js:4` comparten un secreto hardcodeado:

```js
const jwt_secreta = 'contraseñasupersecret';
const secret_jwt  = 'contraseñasupersecret';
```

El token de sesión incluye `email` en el payload (`auth.controller.js:24-37`) y `resetPassword` acepta cualquier JWT firmado con ese secreto cuyo payload tenga `email` (`auth.controller.js:197-229`). Por tanto, **un token de sesión robado o filtrado permite cambiar la contraseña de la cuenta sin ningún token de recuperación**.

Evidencia HTTP: `POST /api/auth/reset-password` con un token de sesión válido devuelve **200** y cambia la contraseña (la comprobación esperaba 400).

Agravantes:
- El token de recuperación no es de un solo uso ni tiene `jti`; se puede reutilizar durante 10 minutos (`auth.controller.js:180`).
- El token de recuperación se firma con la misma clave y no tiene `typ`/`aud` que lo distinga del token de sesión.
- La cookie se emite con `secure: false` y el secreto está en el código (`auth.controller.js:14-22`).

**Corrección recomendada:** secreto por variable de entorno, secreto distinto para recuperación, tokens de un solo uso con `jti` persistido, `aud`/`typ` diferenciados y cookies `secure` en producción.

---

### 3.3. Categorías y usuarios

#### H-06 — MEDIO: falta 404 en subcategorías inexistentes

`src/controllers/category.controller.js:40-53` comprueba `if (!subcategories)`, pero `buscarSubcategorias` devuelve siempre un array (`[]` es truthy). Una categoría padre inexistente devuelve **200** con `subcategories: []` en lugar de **404**.

Evidencia: `GET /api/categories/subcategories/:id` inexistente → **200**.

#### H-07 — MEDIO: falta 404 en reseñas de usuario inexistente

`src/controllers/user.controller.js:68-87` valida el UUID pero no comprueba que el usuario exista antes de devolver las valoraciones. Un usuario inexistente devuelve **200** con `scores: []`.

Evidencia: `GET /api/users/:id/reviews` inexistente → **200**.

---

### 3.4. Productos

#### H-08 — CRÍTICO: el alta de productos no funciona por HTTP

La ruta `POST /api/products/create` es válida a nivel de middleware, pero la creación falla siempre con **400** y no persiste ninguna fila.

Causas encadenadas:

1. `src/controllers/product.controller.js:41-59` envía `nombreProducto`, `descripcionProducto`, `precioProducto`, `categoriaId` y `usuario_id`.
2. `src/queries/product.queries.js:27-35` intenta crear el producto con:
   ```js
   nombre: productoData.nombre ?? productoData.nombreProducto,
   vendedor_id: productoData.vendedor_id ?? productoData.usuarioId
   ```
   - Usa `nombre` en lugar de `titulo` (atributo inexistente en `Producto`).
   - Busca `usuarioId` pero el controlador envía `usuario_id`, así que `vendedor_id` queda indefinido.
3. `src/models/Producto.js:43-54` exige `latitud` y `longitud` (`allowNull: false`), pero ni el middleware ni el controlador las aceptan, validan ni asignan. En la base son `NOT NULL`.

Evidencia HTTP: alta válida → **400** y **+0 filas**; la comprobación de persistencia esperaba +1 fila.

**Corrección recomendada:** unificar nombres (`titulo`, `vendedor_id`), aceptar y validar `latitud`/`longitud`, y añadir una prueba de contrato para el alta.

#### H-09 — MEDIO: la actualización acepta body vacío y título en blanco

En `src/middlewares/product.middleware.js:117` y `src/controllers/product.controller.js:145` se escribe `Object.keys(...).lenght` en lugar de `.length`. La condición nunca se cumple, así que un `PATCH` sin datos devuelve **200**.

Además, en `product.middleware.js:73-81` se comprueba `nombreProducto.length === 0` sin `trim()`: un título de solo espacios pasa la validación y se guarda como cadena vacía.

Evidencia HTTP:
- `PATCH /api/products/:id` sin datos → **200**.
- `PATCH /api/products/:id` con título `"   "` → **200** y `titulo: ""`.

**Corrección recomendada:** corregir `lenght`, validar `trim().length` y exigir al menos un campo actualizable.

---

### 3.5. Transacciones

#### H-10 — CRÍTICO: la compra confía en el `body` y permite suplantación

`src/controllers/transactions.controller.js:15-40` toma `comprador_id`, `vendedor_id` y `producto_id` del `body` y no usa `req.usuario`. `createPurchase` guarda esos valores sin comprobar que el comprador sea el usuario autenticado, que el vendedor sea el dueño del producto o que el producto esté activo.

Evidencia HTTP: con el token de `buyerA` y `comprador_id: buyerX` en el body, la transacción se guardó con **`buyerX` como comprador**.

También hay dos `res.status(...).json(...)` sin `return` en las validaciones iniciales (`transactions.controller.js:19-24` y `28-33`), lo que provoca un intento de doble respuesta.

**Corrección recomendada:** obtener el comprador de `req.usuario.usuario_id`, obtener el vendedor del producto y validar estado, propiedad y duplicados. Añadir `return` en todas las respuestas.

#### H-11 — CRÍTICO: `confirmPurchase` y `rejectPurchase` son inalcanzables

`src/routes/transaction.routes.js:32` y `:35` declaran las rutas sin `/` inicial y con el typo `confirmPruchase`:

```js
router.patch(':id/confirmPruchase', ...)
router.patch(':id/rejectPurchase', ...)
```

Evidencia HTTP:
- `PATCH /api/transactions/:id/confirmPurchase` → **404**.
- `PATCH /api/transactions/:id/confirmPruchase` → **404**.
- `PATCH /api/transactions/:id/rejectPurchase` → **404**.
- El producto de la compra sigue en `activo`, nunca pasa a `vendido`.

Además, si la ruta se corrigiera, `confirmPurchase` (`transactions.controller.js:49-92`) no comprueba que el usuario sea participante y acepta cualquier `pago` del body.

#### H-12 — CRÍTICO: la factura es imposible de emitir

`src/controllers/transactions.controller.js:192`:

```js
if (transaccion.comprador_id !== usuario_id || transaccion.vendedor_id !== usuario_id) {
```

Como comprador y vendedor son personas distintas, la condición es **siempre verdadera** y la factura se rechaza siempre. La comprobación esperaba 201 para comprador y vendedor; ambas devolvieron **400** «No puedes generar la factura si no has hecho la compra».

Si se cambiara a `&&`, la autorización sería correcta; el fallo actual bloquea por completo el módulo de facturación. La tabla `factura.transaccion_id` es UNIQUE, lo que también impide más de una factura por transacción (correcto si la regla es esa).

#### H-13 — CRÍTICO: trueque sin validaciones y endpoint colgado

`src/controllers/transactions.controller.js:128-172` valida que lleguen los IDs y que el producto principal exista, pero **no valida**:

- que el producto ofrecido exista (el FK lo convierte en un 400 genérico);
- que el producto ofrecido pertenezca al comprador;
- que el producto principal esté activo;
- que el producto principal acepte trueque;
- que no sea un trueque contra uno mismo.

Evidencia HTTP:
- Trueque contra uno mismo → **200** y transacción creada.
- Trueque ofreciendo un producto de otro usuario → **200** y transacción creada.
- Producto ofrecido inexistente → **400** genérico (no 404 ni error de validación).

Además, `PUT /api/transactions/barter` apunta a `startBarterOffer`, un handler vacío (`transactions.controller.js:115-126`). La petición **no responde** y agota el timeout de 3 s.

`confirmBarterOffer` y `rejectBarterOffer` sí validan al vendedor y el estado pendiente (pasan sus casos), pero **no completan el intercambio**: solo cambian el estado de la transacción y no actualizan productos ni propiedad. No existe endpoint para cerrar un trueque aceptado.

---

### 3.6. Chat, notificaciones, soporte y puntos de encuentro

- **Chat:** las validaciones de producto, autoconversación, bloqueo, contenido vacío/largo, participante y notificación al destinatario pasan (23/23), pero el esquema UNIQUE de `conversacion` (H-02) impide los casos normales de segundo producto y segundo comprador (2 FAIL).
- **Notificaciones:** 20/20 PASS. Incluye listado, filtros `leido`/`tipo`, paginación, contador, marcar todas, marcar una, borrar y aislamiento entre usuarios.
- **Soporte:** 24/24 PASS. Incluye validaciones, transacción propia/ajena/inexistente, alcance `own`/`all`, permisos de administrador, estados y respuesta.
- **Puntos de encuentro:** 25/25 PASS. Incluye CRUD, rol administrador, coordenadas, actualización parcial y `SET NULL` al borrar un punto asociado a una transacción.

---

### 3.7. Código muerto y deuda técnica

- `src/routes/agentai.routes.js:10` usa `module.router = router` en lugar de `module.exports = router` e importa `../middlewares/ai.middleware` y `../controllers/ai.controller`, que no existen. La ruta no está montada en `app.js`; `POST /api/agentai` devuelve **404**.
- `src/queries/agentai.queries.js` usa `DESC` sin definir, `limite` en lugar de `limit` y `estado_publicacion` en lugar de `estado_publi`.
- No hay rutas para `valoracion`, `imagenproducto`, `reembolso` ni alta de `logro`; esos modelos solo se pudieron auditar de forma estática.
- `src/controllers/product.controller.js:162-197` conserva una versión comentada de `updateProduct` con otro typo (`lenght`).

---

## 4. Detalle de las 29 comprobaciones no superadas

| # | Suite | Comprobación | Esperado | Obtenido |
|---:|---|---|---|---|
| 1 | Esquema | `UsuarioLogro`: UNIQUE individual | índice de una columna | ausente |
| 2 | Esquema | `UsuarioLogro`: índices duplicados | sin duplicados | duplicado compuesto |
| 3 | Esquema | `Favorito`: UNIQUE individual | índice de una columna | ausente |
| 4 | Esquema | `Favorito`: índices duplicados | sin duplicados | duplicado compuesto |
| 5 | Esquema | Índice `producto(estado_publi)` | existe | no existe |
| 6 | HTTP A | Reset con token de sesión | 400 | 200 |
| 7 | HTTP A | Subcategorías de categoría inexistente | 404 | 200 |
| 8 | HTTP A | Reseñas de usuario inexistente | 404 | 200 |
| 9 | HTTP A | Segundo bloqueo a otro usuario | 201 | 409 |
| 10 | HTTP A | Bloqueo de usuario ya bloqueado por otro | 201 | 409 |
| 11 | HTTP A | Alta de producto válida (contrato) | 201 | 400 |
| 12 | HTTP A | Alta válida persiste el producto | +1 fila | +0 filas |
| 13 | HTTP A | `PATCH` producto sin datos | 400 | 200 |
| 14 | HTTP A | `PATCH` producto con título en blanco | 400 | 200 |
| 15 | HTTP B | Trueque contra uno mismo | 400 | 200 |
| 16 | HTTP B | No se crea trueque contra uno mismo | 0 transacciones | 1 creada |
| 17 | HTTP B | Trueque ofreciendo producto ajeno | 400 | 200 |
| 18 | HTTP B | No se crea trueque con producto ajeno | 0 transacciones | 1 creada |
| 19 | HTTP B | Compra usa el usuario del token | comprador del token | comprador del body |
| 20 | HTTP B | Segunda compra pendiente | 200 | 409 |
| 21 | HTTP B | `confirmPurchase` existe y autoriza | 403 | 404 |
| 22 | HTTP B | `confirmPruchase` existe y autoriza | 403 | 404 |
| 23 | HTTP B | Producto vendido tras confirmar compra | vendido | activo |
| 24 | HTTP B | `rejectPurchase` existe y autoriza | 400 | 404 |
| 25 | HTTP B | Factura con el comprador | 201 | 400 |
| 26 | HTTP B | Factura con el vendedor | 201 | 400 |
| 27 | HTTP B | Chat: segundo producto mismo comprador | 201 | 409 |
| 28 | HTTP B | Chat: mismo producto otro comprador | 201 | 409 |
| 29 | Puntual | `PUT /api/transactions/barter` responde | 400 | timeout 3 s |

> Nota: los fallos 11 y 12 son dos comprobaciones del mismo defecto (alta de producto); 15/16 y 17/18 también son parejas estado+efecto en base de datos.

---

## 5. Comportamiento verificado correctamente

Para que el informe no sea solo una lista de fallos, estas son las áreas que respondieron según lo esperado:

- **Salud y 404:** `/api/health`, rutas inexistentes y ausencia de cookie devuelven los códigos correctos.
- **Registro y login:** validaciones, duplicados, email/contraseña, cookie, logout y cuenta suspendida.
- **Recuperación de contraseña:** validación de token inválido, contraseña corta y campos obligatorios (el fallo es la reutilización del token de sesión, no el flujo básico).
- **Perfiles:** perfil propio, perfil público, UUID inválido, usuario inexistente, modificación de datos y baja lógica.
- **Logros:** consulta de logros del usuario autenticado.
- **Productos:** listado, filtros por texto/categoría/precio/trueque, distancia y radio, perfil de vendedor, borrado con propiedad y actualización válida.
- **Favoritos:** alta, duplicado idempotente, listado y borrado.
- **Transacciones:** consulta de transacciones propias y detalles con control de participante.
- **Punto de encuentro de la transacción:** asignación, cambio, transacción cerrada y `SET NULL` al borrar el punto.
- **Chat:** creación idempotente, autoconversación, bloqueo, mensajes vacíos/largos, permisos y notificación.
- **Notificaciones, soporte y puntos de encuentro:** todos sus casos, incluidos permisos y validaciones.

---

## 6. Limitaciones

- No se probaron pasarelas de pago reales: `confirmPurchase` es una simulación y, además, su ruta es inalcanzable.
- No se envió correo real; `forgotPassword` genera un token pero no se probó la entrega del enlace.
- `agentai` quedó fuera del alcance HTTP porque no está montado y le faltan archivos; se revisó solo estáticamente.
- No hay endpoints para valoraciones, imágenes, reembolsos ni alta de logros, así que sus modelos se auditaron únicamente contra el esquema.
- No se hicieron pruebas de concurrencia, carga, CSRF ni de truncamiento de datos pese a que `sql_mode` no incluye `STRICT_TRANS_TABLES`.
- La suite histórica `pnpm test` no pudo ejecutar sus casos: falla al sembrar la segunda transacción por el UNIQUE global de `estado` (0 PASS / 2 FAIL). No se contabiliza en las 406 comprobaciones.
- Las comprobaciones HTTP cubren los casos representativos y de borde descritos; no son una prueba exhaustiva de todas las combinaciones posibles de payloads.

---

## 7. Prioridades de corrección

### P0 — bloquean el uso normal

1. Eliminar los UNIQUE globales de `transaccion` (H-01).
2. Arreglar el alta de productos: `titulo`, `vendedor_id`, `latitud` y `longitud` (H-08).
3. Obtener el comprador del token y validar vendedor/producto en la compra (H-10).
4. Corregir las rutas `confirmPurchase`/`rejectPurchase` y el typo `confirmPruchase` (H-11).
5. Corregir la condición de `generateInvoice` (H-12).
6. Separar el token de recuperación del token de sesión (H-05).

### P1 — integridad y flujos incompletos

7. Validar correctamente las ofertas de trueque y resolver el handler vacío de `PUT /barter` (H-13).
8. Corregir los UNIQUE de `conversacion` y `bloqueo` (H-02, H-03).
9. Devolver 404 en subcategorías y reseñas inexistentes (H-06, H-07).
10. Corregir `lenght` y la validación de títulos en blanco (H-09).

### P2 — calidad, rendimiento y deuda

11. UNIQUE compuesto en `favorito`/`usuario_logro`, eliminar UNIQUE de `valoracion.evaluador_id` e `imagenproducto.producto_id` (H-04).
12. Añadir índice en `producto(estado_publi)` (H-04).
13. Eliminar o completar el código muerto de `agentai` (H-14).
14. Unificar nombres de campos y eliminar código comentado.

---

## 8. Estado final de la auditoría

- **Código del repositorio:** sin cambios. `git status` no muestra modificaciones en `src/` ni en `app.js`.
- **Base de datos:** limpia. Las 17 tablas quedaron con **0 filas**.
- **Datos temporales:** todos los fixtures `aud*`/`probe*` fueron eliminados; no quedan usuarios, productos, transacciones, conversaciones, notificaciones, tickets, bloqueos ni puntos de prueba.
- **Informe anterior:** `test/AUDIT_REPORT.md` se mantiene intacto como histórico.
- **Este informe:** es el único documento nuevo de la reauditoría.

**Conclusión:** la aplicación arranca y una parte importante de los módulos funciona, pero el marketplace no puede operar de forma realista: el esquema impide más de una transacción, conversación o bloqueo; el alta de productos no funciona; la compra permite suplantación; la confirmación de compra y la factura son inalcanzables; y el trueque acepta ofertas inválidas. Las correcciones P0 son requisito previo para considerar funcional el núcleo del producto.
