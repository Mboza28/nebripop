const { ValidationError } = require("sequelize");
const {UUID_REGEX} = require('../controllers/user.controller')


const validateNewProduct = (req, res, next) => {
  const { nombreProducto, descripcionProducto, precioProducto, categoriaId } = req.body || {};

   if(nombreProducto === undefined || descripcionProducto  === undefined || precioProducto  === undefined || categoriaId  === undefined){
        return res.status(400).json({
            ok: false, 
            mensaje: 'Los campos son obligatorios'
        })
    }


    if(nombreProducto){
        if(typeof nombreProducto !== 'string' || nombreProducto.trim().length === 0 || nombreProducto.trim().length > 100){
            return res.status(400).json({
                ok: false, 
                mensaje: 'El titulo es obligatorio'
            });
        }
    }

    if(descripcionProducto){
        if(typeof descripcionProducto !== 'string' || descripcionProducto.trim().length === 0 ||descripcionProducto.trim().length > 500){
            return res.status(400).json({
                ok: false, 
                mensaje: 'La descripcion es obligatoria'
            });
        }
    }

    const numeroPrecio = Number(precioProducto)
    if(precioProducto){
        if(precioProducto === ''|| precioProducto === null||isNaN(numeroPrecio) || numeroPrecio <= 0) {
        return res.status(400).json({
            ok: false, 
            mensaje: 'El precio no debe ser negativo .'
        });
    }
    }

    if(typeof categoriaId !== 'string'|| !UUID_REGEX.test(categoriaId) ){
        return res.status(400).json({
            ok: false, 
            mensaje: 'Debe existir una categoria principal obligatoria'
        });
    }

    req.body = {
        nombreProducto: nombreProducto.trim(),
        descripcionProducto: descripcionProducto.trim(),
        precioProducto: numeroPrecio,
        categoriaId
    }

next();
}

function validateUpdateProduct(req, res, next) {

    const {productId} = req.params
    if(!UUID_REGEX.test(productId)){
        return res.status(400).json({
            ok:false, 
            mensaje:'El ID no es valido.'
        })
    }
    const { nombreProducto, descripcionProducto, precioProducto, categoriaId } = req.body || {};
    const newInformation = {};

        if(nombreProducto !== undefined){
            if(typeof nombreProducto !== 'string' ||nombreProducto.length === 0|| nombreProducto.trim().length > 100){
            return res.status(400).json({
                ok: false, 
                mensaje: 'El nombre del producto es obligatorio'
            });
        } else {
            newInformation.nombreProducto = nombreProducto.trim();
        }   
        }

        if(descripcionProducto !== undefined){
            if(typeof descripcionProducto !== 'string' || descripcionProducto.trim().length === 0 || descripcionProducto.trim().length > 500){
            return res.status(400).json({
                ok: false,
                mensaje: 'La descripcion del producto es obligatoria'
            });
        } else {
            newInformation.descripcionProducto = descripcionProducto.trim();
        }   
        }

           if(precioProducto !== undefined){
            const numeroPrecio = Number(precioProducto)
            if(precioProducto === '' || precioProducto === null || typeof precioProducto === 'boolean' || !Number.isFinite(numeroPrecio) || numeroPrecio <= 0){
            return res.status(400).json({
                ok: false, 
                mensaje: 'El precio del producto es obligatorio'
            })
        }
            newInformation.precioProducto = numeroPrecio  
        }

           if(categoriaId !== undefined){
            if(typeof categoriaId !== 'string' || !UUID_REGEX.test(categoriaId)){
                return res.status(400).json({
                    ok: false, 
                    mensaje: 'La categoria del producto es obligatoria'
                })
            }
            newInformation.categoriaId = categoriaId
        }
            
        
        if(Object.keys(newInformation).lenght === 0) {
            return res.status(400).json({ok:false, mensaje: 'Debes enviar al menos un dato para actualizar'})
        }

        req.body = newInformation
        next()
}

const validateSearchByFilterProducts = (req, res, next) => {
        const {textoQueBuscaUsuario, categoriaId, maximoPrecio, radio, latitud, longitud, aceptaTransaccion} = req.query
        const filtros = {}

        if(textoQueBuscaUsuario !== undefined){
        if(typeof textoQueBuscaUsuario !== 'string' || textoQueBuscaUsuario.length > 255){
            return res.status(400).json({ok: false, mensaje: 'El texto debe ser valido o no superar los 255 caracteres'})
        }
        
        if(textoQueBuscaUsuario.trim().length > 0) {
            filtros.textoQueBuscaUsuario = textoQueBuscaUsuario.trim()
        }
    }

    if(categoriaId !== undefined) {
         if(typeof categoriaId !== 'string' || !UUID_REGEX.test(categoriaId)){
        return res.status(400).json({ok:false, mensaje: 'Formato no valido'})
    }
        filtros.categoriaId = categoriaId
    }
   

    if(maximoPrecio !== undefined){
        const precio = Number(maximoPrecio)
        if(maximoPrecio === '' || typeof precioProducto === 'boolean' || !Number.isFinite(precio) || precio < 0){
            return res.status(400).json({ok: false, mensaje: 'El precio debe ser mayor o igual a 0'})
        } else {
            filtros.maximoPrecio = precio
        }
    }

    if(aceptaTransaccion !== undefined) {
        if(aceptaTransaccion !== 'true' && aceptaTransaccion !== 'false'){
        return res.status(400).json({ok:false, mensaje: 'La transaccion se debe aceptar o cancelar'})
    } else {
        filtros.aceptaTransaccion = aceptaTransaccion === 'true'
    }
    }
    

    if(latitud !== undefined || longitud !== undefined || radio !== undefined) {
        const numeroLatitud = Number(latitud)
        const numeroLongitud = Number(longitud)

        if(!latitud || !longitud || isNaN(numeroLatitud) || isNaN(numeroLongitud) || numeroLatitud < -90 || numeroLatitud > 90 || numeroLongitud < -180 || numeroLongitud > 180){
            return res.status(400).json({ok:false, mensaje: 'Introduce unos rangos validos de psocion'})
        }

        filtros.latitud = numeroLatitud
        filtros.longitud = numeroLongitud

        if(radio){
            const numeroRadio = Number(radio)
            if(!radio || isNaN(numeroRadio) || numeroRadio <= 0 || numeroRadio > 99999){
                return res.status(400).json({ok:false, mensaje: 'El redio debe ser mayor o igual a 0'})
            }

            filtros.radio = numeroRadio
        } 
    }

    req.filtros = filtros
    return next()
}

module.exports = { 
    validateNewProduct, 
    validateUpdateProduct, 
    validateSearchByFilterProducts
};
