const { DataTypes } = require('sequelize');
const sequelize = require('../bbdd/conect');

const Factura = sequelize.define('Factura', {
    factura_id:{
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true

    },
    transaccion_id:{
        type: DataTypes.UUID,
        allowNull: false,
        unique: true
    },
    importe:{
        type: DataTypes.DECIMAL(10,2),
        allowNull: false
    },
    fecha:{
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
}, {
    tableName: 'Factura',
    timestamps: false
});

module.exports = Factura;