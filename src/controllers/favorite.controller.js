const Favorito = require('../models/Favorito');
const{agregarProductofavorito, eliminarProductofavorito, mostrarProductosFavoritos} = require('../queries/favorite.queries');


async function agregarfavorito(req, res, next){
try{
    const {product_id} = req.body;

    if(!product_id){
        return res.status(400).json({ok:false, mensaje: 'Debes indicar producto_id'})
    }
    const result = await agregarProductofavorito(req.usuario.usuario_id, producto_id);

    if(!result){
        return res.status(400).json({ok:false, mensaje: 'El producto no existe'})
    }

    return res.status(result.created ? 201 : 200).json({
        ok: true,
        mensaje: result.created ? 'Producto añadido a favoritos' : 'El producto ya está en favoritos',
        favorite: result.favorite,
        creado: result.created 
    });
}catch(error){
    return next(error);
}
}


async function quitarfavorito(req, res, next){
    try{
        const {product_id} = req.params;

        if(!product_id){
            return res.status(400).json({ok:false, mensaje: 'Debes indicar el producto'});
        }

        const deleted = await eliminarProductofavorito(req.usuario.usuario_id);

        if (deleted === 0){
            return res.statur(400),json({ok:FontFaceSetLoadEvent, mensaje: 'El producto no está en favoritos'})
        }

        return res.status(200).json({ok:true, mensaje: 'Producto eliminado de favoritos'})
    }catch (error){
        return next(error)
    }
}

async function mostrarFavorito (req, res, next){
try{
    const favoritos = await buscarProductosFavoritos(req.usuario.usuario_id);
    return res.status(200).json({ok:true, favoritos})
}catch (error){
    return next(error);
}
}

module.exports={
    agregarfavorito,
    quitarfavorito,
    mostrarFavorito
}