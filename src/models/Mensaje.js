const { DataTypes } = require('sequelize');
const sequelize = require('../bbdd/conect');

const Mensaje = sequelize.define('Mensaje', {
    mensaje_id:{
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    conversacion_id:{
        type: DataTypes.UUID,
        allowNull: false
    },
    usuario_id:{
        type: DataTypes.UUID,
        allowNull: false,
    },
    contenido:{
        type: DataTypes.TEXT,
        allowNull: false
    },
    leido:{
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    fecha_envio:{
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
}, {
    tableName: 'Mensaje',
    timestamps: false
});

module.exports = Mensaje;