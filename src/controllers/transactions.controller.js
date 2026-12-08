

const Producto = require('../models/Producto');
const { createBarter } = require('../queries/transactions.queries');


//COMPRAS
async function startShopping(req, res, next) {
    try {

    } catch (error) {
        return next(error);
    }
}


//TRUEQUES
async function startSwap(req, res, next) {
    try {

    } catch (error) {
        return next(error);
    }
}

async function createBarterOffer(req, res, next) {
    try {

        //Persona que va a hacer el trueque.
        const comprador_id = req.usuario.usuario_id;

        //El producto que le ofrecerá a la persona.
        const { producto_trueque_id } = req.body;

        //El producto que está en venta.
        const { producto_id } = req.body;

        
        // ¿Llegaron los ids?
        if (!producto_id || !producto_trueque_id) {
            return res.status(400).json({
                ok: false,
                mensjae: "No se ha podido realizar dicha operación."
            })
        }

        //Busca el prodcuto por su ID
        const producto = await Producto.findByPk(producto_id);

        // ¿el producto existe?

        if(!producto){
            return res.status(404).json({
                ok:false,
                mensaje: "No se ha encontrado el producto que quieres comprar."
            })
        }

        //Una vez que ya identificamos el producto, accedemos al vendedor de dicho producto.
        const vendedor_id = producto.vendedor_id;

        //Crea un nuevo registro en la base de datos.
        await createBarter(comprador_id, vendedor_id, producto_id, producto_trueque_id);

        return res.status(200).json({
            ok: true
        })
    } catch (error) {
        return next(error);
    }
}



module.exports = { startShopping, startSwap, createBarterOffer };