const {PuntoEncuentro} = require ('../models/asociaciones')

async function buscarPuntosEncuentro(){
    return PuntoEncuentro.findAll({
        order:[['nombre' , 'ASC']]
    })
}


async function buscarPuntosEncuentroPorId(puntoEncuentroId){
    if(!puntoEncuentroId) return null
    return PuntoEncuentro.findByPk(puntoEncuentroId);
}

async function crearPuntoEncuentro(puntoEncuentroData) {
  if(!puntoEncuentroData) return null
  return PuntoEncuentro.create(puntoEncuentroData);
}

async function actualizarPuntoEncuentro(puntoEncuentroId, datos) {
  if(!puntoEncuentroId || !datos || Object.keys(datos).length === 0){
    return null;
  }

  await PuntoEncuentro.update(datos, {
    where: { punto_encuentro_id: puntoEncuentroId }
  });

  return PuntoEncuentro.findByPk(puntoEncuentroId);
}

async function eliminarPuntoEncuentro(puntoEncuentroId) {
  if(!puntoEncuentroId) return 0;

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