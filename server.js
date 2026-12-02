const app = require('./app.js')
const sequelize = require ('./src/bbdd/conect.js')
const jwt = require ('jsonwebtoken')


const PORT = 3000;

async function iniciarServer(){
  try{
    await sequelize.authenticate();
    console.log("Conexion con la base de datos OK");
  
    app.listen(PORT, () => {
      console.log(`Servidor levantado en: http://localhost:${PORT}`);
    });   
  
  } catch (err){
    console.error(`Error: ${err.message}`)
  }
}

iniciarServer();