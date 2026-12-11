const { Op } = require('sequelize');
const { Categoria } = require('../models/asociaciones');

async function buscarCategoriasPadre(){
  return await Categoria.findAll({
    where: {
      categoria_padre_id: null
    },
    order: [['nombre', 'ASC']]
  });
}

async function buscarSubcategorias(categoria_id){
  return await Categoria.findAll({
    where: { 
      categoria_padre_id: categoria_id 
    },
    order: [['nombre', 'ASC']],
  });
}

async function buscarCategoriaPorId(categoriaId){
  return await Categoria.findByPk(categoriaId)
}

module.exports={
  buscarCategoriasPadre,
  buscarSubcategorias,
  buscarCategoriaPorId
}