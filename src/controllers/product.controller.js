const { buscarProductosPorUsuario } = require('../queries/product.queries');

async function showProductsProfile(req, res, next) {
  try {
    const products = await buscarProductosPorUsuario(req.usuario.usuario_id);

    return res.status(200).json({ ok: true, products });
  } catch (error) {
    return next(error);
  }
}

module.exports = { showProductsProfile }