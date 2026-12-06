

const {
    createBarter
} = require('../queries/transactions.queries');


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

async function selectProductToBarter(req, res, next) {
    try {
        const { comprador_id, vendedor_id, producto_id, producto_trueque_id, tipo, estado, } = req.body;

        if (!producto_id || !producto_trueque_id) {
            return res.status(404).json({
                ok: false,
                mensjae: "No se ha podido detectar el producto que quieres intercambiar."
            })
        }

        //Crea un nuevo registro en la base de datos.
        await createBarter(comprador_id, vendedor_id, producto_id, producto_trueque_id, tipo, estado);

        return res.status(200).json({
            ok: true
        })
    } catch (error) {
        return next(error);
    }
}



module.exports = { startShopping, startSwap, selectProductToBarter };