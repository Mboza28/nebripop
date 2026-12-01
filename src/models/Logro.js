const { DataTypes } = require('sequelize');
const sequelize = require('../bbdd/conect');

const Logro = sequelize.define('Logro', {
    logro_id:{
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    nombre: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    descripcion: {
        type: DataTypes.STRING,
        allowNull: false
    },
    icono_url:{
        type: DataTypes.STRING,
        allowNull: false
    },
},{
    tableName: 'Logro',
    timestamps: false
});

module.exports = Logro;