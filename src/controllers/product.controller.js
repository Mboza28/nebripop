const { buscarProductosPorUsuario, crearProducto } = require('../queries/product.queries');
const { searchCategoriesById } = require('../queries/categories.queries')

async function showProductsProfile(req, res, next) {
  try {
    const products = await buscarProductosPorUsuario(req.usuario.usuario_id)

    return res.status(200).json({ ok: true, products })
  } catch (error) {
    return next(error)
  }
}

const createNewProduct = async (req, res, next) => {
  try {
    const { nombreProducto, descripcionProducto, caracteristicasProducto, precioProducto, categoriaId } = req.body
    const sellerId = req.usuario.usuario_id

    const category = await searchCategoriesById(categoriaId)
    if(!category){
      return res.status(400).json({ok: false, mensaje: 'La categoría no existe.'})
    }

    const newProduct = await createProduct({
      nombreProducto,
      descripcionProducto,
      caracteristicasProducto,
      precioProducto,
      categoriaId,
      usuario_id: sellerId,
    })

    return res.status(201).json({ ok: true, mensaje: 'Producto creado correctamente.', product: newProduct })


  } catch (error) {
    next(error)
  }
}
module.exports = { showProductsProfile, createNewProduct }