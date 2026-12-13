const { DataTypes } = require('sequelize');
const sequelize = require('../bbdd/conect');

const Reembolso = sequelize.define('Reembolso', {
    reembolso_id:{
        type:DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    transaccion_id:{
        type: DataTypes.UUID,
        allowNull: false
    },
    importe:{
        type: DataTypes.DECIMAL(10,2),
        allowNull: false
    },
    estado:{
        type: DataTypes.ENUM('solicitado', 'aprobado', 'rechazado','pendiente','completado'),
        defaultValue: 'solicitado'
    },
    motivo:{
        type: DataTypes.STRING(200),
        allowNull: false
    },
    fecha:{
         type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
}, {
    tableName: 'Reembolso',
    timestamps: false
});

module.exports = Reembolso;