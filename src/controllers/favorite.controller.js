const {
    agregarProductofavorito, 
    eliminarProductofavorito, 
    buscarProductosFavoritos
} = require('../queries/favorite.queries');

// Validación rápida de UUID v4 / formato UUID estándar
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function addFavorite(req, res, next){
    try{
        const {product_id} = req.body || {};

        if(!product_id){
            return res.status(400).json({
                ok:false, 
                mensaje: 'Debes indicar producto_id'
            });
        }

        if(!UUID_REGEX.test(product_id)){
            return res.status(400).json({
                ok: false,
                mensaje: 'El ID de producto no es válido.'
            });
        }

        const result = await agregarProductofavorito(req.usuario.usuario_id, product_id);

        if(!result){
            return res.status(400).json({
                ok:false, 
                mensaje: 'El producto no existe'
            });
        }

        return res.status(result.created ? 201 : 200).json({
            ok: true,
            mensaje: result.created ? 'Producto añadido a favoritos' : 'El producto ya está en favoritos',
            favorito: result.favorite,
            creado: result.created 
        });
    }catch(error){
        return next(error);
    }
}

async function removeFavorite(req, res, next){
    try{
        const product_id = req.params.productId;

        if(!product_id){
            return res.status(400).json({
                ok:false, 
                mensaje: 'Debes indicar el producto'
            });
        }

        if(!UUID_REGEX.test(product_id)){
            return res.status(400).json({
                ok: false,
                mensaje: 'El ID de producto no es válido.'
            });
        }

        const deleted = await eliminarProductofavorito(req.usuario.usuario_id, product_id);

        if (deleted === 0){
            return res.status(400).json({
                ok: false,
                mensaje: 'El producto no está en favoritos'
            });
        }

        return res.status(200).json({
            ok:true, 
            mensaje: 'Producto eliminado de favoritos'
        });
    }catch (error){
        return next(error)
    }
}

async function showFavorite (req, res, next){
    try{
        const favorite = await buscarProductosFavoritos(req.usuario.usuario_id);
        return res.status(200).json({ok:true, favorite})
    }catch (error){
        return next(error);
    }
}

module.exports={
    addFavorite,
    showFavorite,
    removeFavorite
}