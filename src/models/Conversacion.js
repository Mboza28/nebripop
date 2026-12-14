const { DataTypes } = require('sequelize');
const sequelize = require('../bbdd/conect');

const Conversacion = sequelize.define('Conversacion', {
    conversacion_id:{
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    comprador_id:{
        type: DataTypes.UUID,
        allowNull: false
    },
    vendedor_id:{
        type: DataTypes.UUID,
        allowNull: false
    },
    producto_id:{
        type: DataTypes.UUID,
        allowNull: false
    },
    creada_en:{
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
},{
    tableName: 'Conversacion',
    timestamps: false,
    indexes: [{
        unique: true,
        fields: ['comprador_id', 'producto_id']
    },{ 
        fields: ['producto_id'] 
    }]
})

module.exports = Conversacion