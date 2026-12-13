const { DataTypes } = require('sequelize');
const sequelize = require('../bbdd/conect');

const Valoracion = sequelize.define('Valoracion', {
    valoracion_id:{
        type:DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    transaccion_id:{
        type: DataTypes.UUID,
        allowNull: false,
        unique: true
    },
    evaluado_id:{
        type: DataTypes.UUID,
        allowNull: false
    },
    evaluador_id:{
        type: DataTypes.UUID,
        allowNull: false,
        unique: true
    },
    fecha:{
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    comentario:{
        type: DataTypes.STRING(250),
        allowNull: true
    },
    puntuacion:{
        type: DataTypes.DECIMAL(2,1),
        allowNull: false,
        validate:{
            min: 1,
            max: 5
        }
    },
},{
    tableName: 'Valoracion',
    timestamps: false
});

module.exports = Valoracion;