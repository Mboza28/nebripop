const validateNewProduct = (req, res, next) => {
  const { nombreProducto, descripcionProducto, caracteristicasProducto, precioProducto, categoriaId } = req.body;

// Aqui faltan muuchas verificaciones como que sean strings, que no exceda el tamaño de los campos de la base de datos, que el precio no pueda
// ser menos que 0. Y caracteristicas no existe en la BBDD.
    if (!nombreProducto || !descripcionProducto || !caracteristicasProducto || !precioProducto || !categoriaId) {
        return res.status(400).json({ok: false, mensaje: 'Todos los campos son obligatorios.'});
    }

    if(precioProducto < 0){
        return res.status(400).json({ok: false, mensaje: 'El precio no debe ser negativo .'});
    }
next();
}

module.exports = { validateNewProduct };
