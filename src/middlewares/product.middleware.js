const validateNewProduct = (req, res, next) => {
  const { nombreProducto, descripcionProducto, caracteristicasProducto, precioProducto, categoriaId } = req.body;


    if (!nombreProducto || !descripcionProducto || !caracteristicasProducto || !precioProducto || !categoriaId) {
        return res.status(400).json({ok: false, mensaje: 'Todos los campos son obligatorios.'});
    }

    if(precioProducto < 0){
        return res.status(400).json({ok: false, mensaje: 'El precio no debe ser negativo .'});
    }
next();
}

module.exports = { validateNewProduct };
