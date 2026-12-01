const { DataTypes } = require('sequelize');
const sequelize = require('../bbdd/conect');

const Notificacion = sequelize.define('Notificacion', {
    notificacion_id:{
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    usuario_id:{
        type: DataTypes.UUID,
        allowNull: false
    },
    tipo:{
        type: DataTypes.ENUM('soporte', 'sistema','transaccion','mensaje','logro'),
        allowNull: false
    },
    contenido:{
        type: DataTypes.STRING(500),
        allowNull: false
    },
    leido:{
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    creada_en:{
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
}, {
    tableName: 'Notificacion',
    timestamps: false
});

module.exports = Notificacion;