const {Categorias} = require('../models');

async function obtainMainCategories(req, res, next) {
    try{
        const categories = await Categorias.findAll({
            where: {
                categoria_padre_id: null
            },
        })
        return res.status(200).json({ok: true, mensaje: 'Categorias obtenidas'(categories)})
    } catch (error) {
        return next(error)
    }
}

async function obtainSubcategories (req, res, next) {
    try{
        const {categoria_padre_id} = req.params;

        const subcategories = await Categorias.findAll({
            where: {
                categoria_padre_id: categoria_padre_id
            }
        })
        return res.status(200).json({ok: true, mensaje: 'Subcategorias obtenidas'(subcategories)})
    } catch (error) {
        return next(error)
    }
}

module.exports = {
    obtainMainCategories,
    obtainSubcategories
};