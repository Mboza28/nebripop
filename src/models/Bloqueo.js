const { DataTypes } = require('sequelize');
const sequelize = require('../bbdd/conect');

const Bloqueo = sequelize.define('Bloqueo', {
    bloqueo_id:{
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    usuario_id:{
        type: DataTypes.UUID,
        allowNull: false
    },
    usuario_bloqueado_id
});

module.exports = Bloqueo;