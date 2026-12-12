const { ValidationError } = require("sequelize");
const {UUID_REGEX} = require('../controllers/user.controller')


const validateNewProduct = (req, res, next) => {
  const { nombreProducto, descripcionProducto, precioProducto, categoriaId } = req.body || {};

   if(!nombreProducto || !descripcionProducto || !precioProducto || !categoriaId){
        return res.status(400).json({ok: false, mensaje: 'Los campos son obligatorios'})
    }

// Aqui faltan muuchas verificaciones como que sean strings, que no exceda el tamaño de los campos de la base de datos, que el precio no pueda
// ser menos que 0. Y caracteristicas no existe en la BBDD.
    if (!nombreProducto || !descripcionProducto || !precioProducto || !categoriaId) {
        return res.status(400).json({ok: false, mensaje: 'Todos los campos son obligatorios.'});
    }

    if(nombreProducto){
        if(typeof nombreProducto !== 'string' || nombreProducto.trim() < 255){
            return res.status(400).json({
                ok: false, 
                mensaje: 'El titulo es obligatorio'
            });
        }
    }

    if(descripcionProducto){
        if(typeof descripcionProducto !== 'string' || descripcionProducto.trim() < 255){
            return res.status(400).json({
                ok: false, 
                mensaje: 'La descripcion es obligatoria'
            });
        }
    }
    
    if(precioProducto){
        const numeroPrecio = Number(numeroPrecio)
        if(isNaN(numeroPrecio) || numeroPrecio <= 0) {
        return res.status(400).json({ok: false, mensaje: 'El precio no debe ser negativo .'});
    }
    }

    if(!categoriaId){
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

next(error);
}

async function validateUpdateProduct(req, res, next){
    const { nombreProducto, descripcionProducto, precioProducto, categoriaId } = req.body || {};
    const newInformation = {};

        if(!nombreProducto){
            if(typeof nombreProducto !== 'string' || nombreProducto.trim() < 255){
            return res.status(400).json({
                ok: false, 
                mensaje: 'El nombre del producto es obligatorio'
            });
        } else {
            newInformation.nombreProducto = nombreProducto;
        }   
        }

        if(!descripcionProducto){
            if(typeof descripcionProducto !== 'string' || descripcionProducto.trim() < 255){
            return res.status(400).json({
                ok: false,
                mensaje: 'La descripcion del producto es obligatoria'
            });
        } else {
            newInformation.descripcionProducto = descripcionProducto;
        }   
        }

           if(!precioProducto){
            const numeroPrecio = Number(numeroPrecio)
            if(isNaN(numeroPrecio < 0 )){
            return res.status(400).json(ok = false, mensaje = 'El precio del producto es obligatorio')
        } else {
            newInformation.precioProducto
        }   
        }

           if(!categoriaId){
            return res.status(400).json(ok = false, mensaje = 'La categoria del producto es obligatoria')
        } else {
            newInformation.categoriaId
        } 
        
        if(newInformation.lenght === 0) {
            return res.status(400).json({ok:false, mensaje: 'Debes enviar al menos un dato para actualizar'})
        }

        req.body = newInformation
        next(error)
}

    


const validateSearchByFilterProducts = (req, res, next) => {
        const {textoQueBuscaUsuario, categoriaId, maximoPrecio, radio, latitud, longitud, aceptaTransaccion} = req.query
        const filtros = {}

        if(!textoQueBuscaUsuario){
        if(typeof textoQueBuscaUsuario !== 'string' || textoQueBuscaUsuario.lenght > 255){
            return res.status(400).json({ok: false, mensaje: 'El texto debe ser valido o no superar los 255 caracteres'})
        } else {
            filtros.textoQueBuscaUsuario = textoQueBuscaUsuario.trim()
        }
    }

    if(!UUID_REGEX.test(categoriaId)){
        return res.status(400).json({ok:false, mensaje: 'Formato no valido'})
    } else {
        filtros.categoriaId = categoriaId
    }

    if(!maximoPrecio){
        const precio = Number(maximoPrecio)
        if(isNaN(precio) || precio < 0){
            return res.status(400).json({ok: false, mensaje: 'El precio debe ser mayor o igual a 0'})
        } else {
            filtros.precio = maximoPrecio
        }
    }

    if(!aceptaTransaccion == 'true' && !aceptaTransaccion == 'false'){
        return res.status(400).json({ok:false, mensaje: 'La transaccion se debe aceptar o cancelar'})
    } else {
        filtros.aceptaTransaccion = aceptaTransaccion === 'true'
    }

    if(latitud || longitud || radio) {
        const numeroLatitud = Number(latitud)
        const numeroLongitud = Number(longitud)

        if(!latitud || !longitud || isNan(numeroLatitud) || isNaN(numeroLongitud) || numeroLatitud < -90 || numeroLatitud > 90 || numeroLongitud < -180 || numeroLongitud > 180){
            return res.status(400).json({ok:false, mensaje: 'Introduce unos rangos validos de psocion'})
        }

        filtros.latitud = numeroLatitud
        filtros.longitud = numeroLongitud

        if(radio){
            const numeroRadio = Number(radio)
            if(!radio || isNan(numeroRadio) || numeroRadio <= 0 || numeroRadio > 99999){
                return res.status(400).json({ok:false, mensaje: 'El redio debe ser mayor o igual a 0'})
            }
        } 
    }

    req.filtros = filtros
    next(error)
}

    
module.exports = { validateNewProduct, validateUpdateProduct, validateSearchByFilterProducts};
