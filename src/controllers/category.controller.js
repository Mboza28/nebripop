const {
    buscarCategoriasPadre,
    buscarSubcategorias
} = require('../queries/category.queries');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function showMainCategories(req, res, next) {
    try{
        const categories = await buscarCategoriasPadre();

        if(!categories){
            return res.status(400).json({
                ok: false,
                mensaje: "No existen categorias."
            })
        }

        return res.status(200).json({
            ok: true, 
            mensaje: 'Categorias obtenidas'(categories),
            categories
        });
    } catch (error) {
        return next(error)
    }
}

async function showSubcategories (req, res, next) {
    try{
        const {categoria_padre_id} = req.params;

        if(!UUID_REGEX.test(categoria_padre_id)){
            return res.status(400).json({
                ok: false,
                mensaje: "El ID es incorrecto."
            })
        }

        const subcategories = await buscarSubcategorias(categoria_padre_id);

        if(!subcategories){
            return res.status(400).json({
                ok: false,
                mensaje: "No existen subcategorias para esta categoria padre."
            });
        }
        
        return res.status(200).json({
            ok: true,
            mensaje: 'Subcategorias obtenidas'(subcategories),
            subcategories
        });
    } catch (error) {
        return next(error);
    }
}

module.exports = {
    showMainCategories,
    showSubcategories
};