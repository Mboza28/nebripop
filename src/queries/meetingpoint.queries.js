const {puntoEncuentro, PuntoEncuentro} = require ('../models/asociaciones')

async function buscarPuntosEncuentro(){
    return PuntoEncuentro.findAll({
        order:[['nombre' , 'ASC']]
    })
}


async function buscarPuntosEncuentroPorId(puntoEncuentroId){
    return PuntoEncuentro.findByPk(puntoEncuentroId);
}

async function crearPuntoEncuentro(puntoEncuentroData) {
  return PuntoEncuentro.create(puntoEncuentroData);
}

async function actualizarPuntoEncuentro(puntoEncuentroId, datos) {
  await PuntoEncuentro.update(datos, {
    where: { punto_encuentro_id: puntoEncuentroId }
  });

  return PuntoEncuentro.findByPk(puntoEncuentroId);
}

async function eliminarPuntoEncuentro(puntoEncuentroId) {
  return PuntoEncuentro.destroy({
    where: { punto_encuentro_id: puntoEncuentroId }
  });
}


module.exports ={
    buscarPuntosEncuentro,
    buscarPuntosEncuentroPorId,
    crearPuntoEncuentro,
    actualizarPuntoEncuentro,
    eliminarPuntoEncuentro
}