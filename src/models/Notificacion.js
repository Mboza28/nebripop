const { DataTypes } = require('sequelize');
const sequelize = require('../bbdd/conect');

const TIPOS_NOTIFICACION = [
    'soporte',
    'sistema',
    'transaccion',
    'mensaje',
    'logro',
    'oferta',
    'reserva',
    'envio',
    'valoracion',
    'favorito'
];

const Notificacion = sequelize.define('Notificacion', {
    notificacion_id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    usuario_id: {
        type: DataTypes.UUID,
        allowNull: false
    },
    tipo: {
        type: DataTypes.ENUM(...TIPOS_NOTIFICACION),
        allowNull: false
    },
    titulo: {
        type: DataTypes.STRING(120),
        allowNull: true
    },
    contenido: {
        type: DataTypes.STRING(500),
        allowNull: false
    },
    referencia_id: {
        type: DataTypes.UUID,
        allowNull: true
    },
    url: {
        type: DataTypes.STRING(500),
        allowNull: true
    },
    leido: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    leida_en: {
        type: DataTypes.DATE,
        allowNull: true
    },
    creada_en: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
}, {
    tableName: 'Notificacion',
    timestamps: false,
    indexes: [
        {
            fields: ['usuario_id', 'leido', 'creada_en']
        }
    ]
});

module.exports = Notificacion;
module.exports.TIPOS_NOTIFICACION = TIPOS_NOTIFICACION;
