const { ValidationError } = require("sequelize");

const validateNewProduct = (req, res, next) => {
  const { nombreProducto, descripcionProducto, precioProducto, categoriaId } = req.body || {};

   if(!nombreProducto || !descripcionProducto || !precioProducto || !categoriaId){
        return res.status(400).json({
            ok: false, 
            mensaje: 'Los cambios son obligatorios'
        })
    }

    if (!nombreProducto || !descripcionProducto || !caracteristicasProducto || !precioProducto || !categoriaId) {
        return res.status(400).json({
            ok: false, 
            mensaje: 'Todos los campos son obligatorios.'
        });
    }

    if(!nombreProducto){
        if(typeof nombreProducto !== 'string' || nombreProducto.trim() < 255){
            return res.status(400).json({
                ok: false, 
                mensaje: 'El titulo es obligatorio'
            });
        }
    }

    if(!descripcionProducto){
        if(typeof descripcionProducto !== 'string' || descripcionProducto.trim() < 255){
            return res.status(400).json({
                ok: false, 
                mensaje: 'La descripcion es obligatoria'
            });
        }
    }
    
    if(!precioProducto){
        if(isNaN(numeroPrecio) || numeroPrecio < 0) {
            return res.status(400).json({
                ok: false, 
                mensaje: 'El precio no debe ser negativo .'
            });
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
        
    next(error)
}

    


module.exports = { validateNewProduct, validateUpdateProduct};
