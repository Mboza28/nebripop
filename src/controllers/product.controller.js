const { buscarProductosPorUsuario } = require('../queries/product.queries');

async function showProductsProfile(req, res, next) {
  try {
    const productos = await buscarProductosPorUsuario(req.usuario.usuario_id);

    return res.status(200).json({ ok: true, productos });
  } catch (error) {
    return next(error);
  }
}

module.exports = { showProductsProfile }