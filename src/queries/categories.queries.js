const {Categoria} = require('../models/Categoria');

const obtainMainCategories = async () => {
    return await Categoria.findAll({
        where: {categoria_padre_id: null},
        order: [['nombre', 'ASC']]
    })
}

const obtainSubcategories = async (categoria_padre_id) => {
    return await Categoria.findAll({
        where: {categoria_padre_id},
        order: [['nombre', 'ASC']],
    })
}

const searchCategoriesById = async (categoryId) => {
    return await Categoria.findByPk(categoriaId)
}

module.exports = {
    obtainMainCategories,
    obtainSubcategories,
    searchCategoriesById,
}

