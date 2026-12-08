const { Op } = require('sequelize');
const { Categoria } = require('../models/asociaciones');

async function buscarCategoriasPadre(){
  return Categoria.findAll({
    where: {
      categoria_padre_id: null
    },
  });
}

async function buscarSubcategorias(categoria_id){
  return Categoria.findAll({
    where: {
      categoria_padre_id: categoria_id
    }
  });
}

module.exports={
  buscarCategoriasPadre,
  buscarSubcategorias
}