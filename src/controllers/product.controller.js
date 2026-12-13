const { 
  buscarProductosPorUsuario, 
  crearProducto, 
  eliminarProducto, 
  buscarProductoPorId, 
  actualizarProducto, 
  buscarProductosParaFiltrar 
} = require('../queries/product.queries');
const { buscarCategoriaPorId } = require('../queries/category.queries')
const {UUID_REGEX} = require('./user.controller')

const calcularDistanciaKilometros =(latitud1, longitud1, latitud2, longitud2) => {
  const radio_tierra = 6371
  const pasarDegradosaRadianes = (grados) => (grados*Math.PI)/180 

  const diferenciaLatitud = pasarDegradosaRadianes(latitud2-latitud1)
  const diferenciaLongitud = pasarDegradosaRadianes(longitud2-longitud1)

  const formulaHaversine =
  Math.sin(diferenciaLatitud / 2) ** 2 + Math.cos(pasarDegradosaRadianes(latitud1)) * Math.cos(pasarDegradosaRadianes(latitud2)) * Math.sin(diferenciaLongitud / 2) ** 2

  const c = 2 * Math.atan2(Math.sqrt(formulaHaversine), Math.sqrt(1-formulaHaversine))
  return Number((radio_tierra * c).toFixed(2))
}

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
    const vendedorId = req.usuario.usuario_id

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
      usuario_id: vendedorId,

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

    if(!UUID_REGEX.test(productId)){
      return res.status(400).json({
        ok: false, 
        mensaje: 'El ID del producto no es valido'
      })
    }

    const product = await buscarProductoPorId(productId);
    if(!product){
      return res.status(404).json({
        ok: false, 
        mensaje: 'El producto no ha podido ser encontrado o no existe.'})
    }

    if(product.vendedor_id !== sellerId){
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

const updateProduct = async(req, res, next) => {
  try{

    const {productId} = req.params
    const userId = req.usuario.usuario_id

    const producto = await buscarProductoPorId(productId)
    if(!producto){
      return res.status(404).json({
        ok:false, 
        mensaje: 'El producto no ha podido ser encontrado o no existe'
      })
    }

    if(producto.vendedor_id !== userId){
      return res.status(403).json({
        ok: false,
        mensaje: 'El producto no puede ser modificado porque no pertenece a tu Id'
      })
    }

    const updateData ={}
    if(req.body.nombreProducto !== undefined) updateData.titulo = req.body.nombreProducto
    if(req.body.descripcionProducto !== undefined) updateData.descripcion = req.body.descripcionProducto
    if(req.body.precioProducto !== undefined) updateData.precio = req.body.precioProducto
    if(req.body.categoriaId !== undefined) updateData.categoria_id = req.body.categoriaId

    if(req.body.categoriaId !== undefined){
      const categoria = await buscarCategoriaPorId(req.body.categoriaId)
    if(!categoria){
      return res.status(400).json({
        ok:false, 
        mensaje: 'Categoria no existente'
      })
    }
      updateData.categoria_id = req.body.categoriaId
    }
    
    if(Object.keys(updateData).lenght === 0){
    return res.status(400).json({
      ok:false, 
      mensaje: 'Datos incorrectos para actualizar'
    })
    }

    const updatedProduct = await actualizarProducto(productId, updateData)
    return res.status(200).json({
      ok: true, 
      mensaje:'Producto actualizado', product: updatedProduct
    })

  } catch(error){
  return next(error)
}
} 
/*const updateProduct = async (req, res, next) => {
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
*/

const searchProducts = async (req, res, next) => {
  try{
    const filtros = {...req.filtros}
    const productosDatabase = await buscarProductosParaFiltrar(filtros)

    let productos = productosDatabase.map((producto) => producto.toJSON())

    if(filtros.latitud !== undefined && filtros.longitud !== undefined){
      productos = productos.map((producto) => {
        const distanciaKilometros = calcularDistanciaKilometros(
          filtros.latitud,
          filtros.longitud,
          Number(producto.latitud),
          Number(producto.longitud)
        )
        return {...producto, distanciaKilometros}
      })

      if(filtros.radio !== undefined){
        productos = productos.filter((producto) => producto.distanciaKilometros <= filtros.radio)
      }
    }

    return res.status(200).json({
      ok:true, 
      mensaje: 'Productos buscados', 
      productos
    })
  } catch(error){
    next(error)
  }
}
module.exports = { 
  showProductsProfile, 
  createNewProduct, 
  deleteProduct,
  updateProduct, 
  searchProducts 
};
