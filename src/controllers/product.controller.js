const { buscarProductosPorUsuario, crearProducto, eliminarProducto } = require('../queries/product.queries');
const { searchCategoriesById } = require('../queries/categories.queries')
const {paramsAvailableToChange} = require('../middlewares/product.middleware')

async function showProductsProfile(req, res, next) {
  try {
    const products = await buscarProductosPorUsuario(req.usuario.usuario_id)

    return res.status(200).json({ 
      ok: true, 
      products 
    });
  } catch (error) {
    return next(error)
  }
}

const createNewProduct = async (req, res, next) => {
  try {
    const { nombreProducto, descripcionProducto, precioProducto, categoriaId } = req.body || {}
    const sellerId = req.usuario.usuario_id

    const category = await buscarCategoriaPorId(categoriaId)
    if(!category){
      return res.status(400).json({
        ok: false, 
        mensaje: 'La categoría no existe.'
      });
    }

    //Hay que pasarle las cosas como clave valor
    const newProduct = await crearProducto({
      nombreProducto,
      descripcionProducto,
      precioProducto,
      categoriaId,
      usuario_id: sellerId,

    })

    return res.status(201).json({ 
      ok: true, 
      mensaje: 'Producto creado correctamente.', 
      product: newProduct 
    });

  } catch (error) {
    next(error)
  }
}

const deleteProduct = async (req, res, next) => {
  try{
    const { productId } = req.params;
    const sellerId = req.usuario.usuario_id;

    const product = await buscarProductoPorId(productId);
    if(!product){
      return res.status(404).json({
        ok: false, 
        mensaje: 'El producto no ha podido ser encontrado o no existe.'})
    }

    if(product.usuario_id !== sellerId){
      return res.status(403).json({
        ok: false, 
        mensaje: 'No puedes eliminar un producto que no pertenece a tu id.'}) 
    }

    await eliminarProducto(productId);
    return res.status(200).json({
      ok: true, 
      mensaje: 'Producto eliminado correctamente.'})
  } catch (error) {
    next(error)
  }
} 

const updateProduct = async (req, res, next) => {
  try {
    const { productId } = req.params

    const userId = req.usuario.usuario_id

    const producto = await buscarProductoPorId(productId)
    if(!producto) {
      return res.status(404).json({ok: false, mensaje: 'El producto no ha podido ser encontrado o no existe.'})
    }

    if(producto.usuario_id !== userId) {
      return res.status(403).json({ok: false, mensaje: 'No puedes modificar un producto que no pertenece a tu id.'})
    }

    const paramsAvailableToUpdate = ['nombreProducto', 'descripcionProducto', 'caracteristicasProducto', 'precioProducto', 'categoriaId']

    const updateData = {}
    paramsAvailableToUpdate.forEach(param => {
      if(req.body[param] !== undefined) {
        updateData[param] = req.body[param]
      }
    })

      if(updateData.lenght === 0){
        return res.status(400).json({ok: false, mensaje: 'No se han enviado datos correctos para actualizar.'})
      }

      const updatedProduct = await actualizarProducto(productId, updateData)
      return res.status(200).json({ok: true, mensaje: 'Producto actualizado correctamente.', product: updatedProduct})

  } catch (error) {
    next(error)
  }
}

module.exports = { showProductsProfile, createNewProduct, deleteProduct, updateProduct };
