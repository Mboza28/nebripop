const app = require('./app.js');
const sequelize = require ('./src/bbdd/conect.js');

// Importamos la creación de un servidor de Socket.io
const { Server } = require('socket.io');
// Importamos la creacion de un servidor http de node
const { createServer } = require('node:http');

const PORT = process.env.PORT ?? 3000; // ESTO DEBERIA VENIR DE VARIABLE DE ENTORNO

async function startServer(){
  try{
    await sequelize.authenticate();
    console.log("Conexion con la base de datos OK");

    // utilizamos la app de express creada para crear un servidor http
    const httpServer = createServer(app);

    // le pasamos a websockets este servidor http creado para que sepa sobre qué servidor debe trabajar
    const io = new Server(httpServer);

    // cuando recibe el evento de conexion abre una conexion, hace el handshake por detrás y establece una conexion
    io.on('connection', (socket) => {
      console.log('Un usuario se ha conectado');

      socket.on('disconnect', () => {
        console.log('Un usuario se ha desconectado.');
      });

      // cuando le llega un evento chat message, podemos hacer lo que queramos con él, como emitirlo al resto de usuarios
      socket.on('chat message', (message) => {
        console.log('message: ' + message);
        io.emit('chat message', message);
      });
    })


    // En lugar de escuchar la app escuchamos el server, asi tenemos todo junto en un solo servidor tanto http como websockets
    httpServer.listen(PORT, () => {
      console.log(`Servidor levantado en: http://localhost:${PORT}`);
    });
  
  } catch (err){
    console.error(`Error: ${err.message}`);
  }
}

startServer();
