const { 
    buscarProductosPorUsuario, 
    crearProducto, 
    eliminarProducto 
  } = require('../queries/product.queries');
const { buscarCategoriaPorId } = require('../queries/category.queries')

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
    // No existen caracteristicas en la base de datos, solo existe descripcion. Faltan verificaciones
    const { nombreProducto, descripcionProducto, caracteristicasProducto, precioProducto, categoriaId } = req.body
    const sellerId = req.usuario.usuario_id

    const category = await buscarCategoriaPorId(categoriaId)
    if(!category){
      return res.status(400).json({
        ok: false, 
        mensaje: 'La categoría no existe.'
      });
    }
    
    // Esto no va a funcionar, tienes que pasarle la info con la clave como se referencia en la bbdd
    const newProduct = await crearProducto({
      titulo: nombreProducto,
      descripcion: descripcionProducto,
      precio: precioProducto,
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

module.exports = { 
  showProductsProfile, 
  createNewProduct, 
  deleteProduct 
};