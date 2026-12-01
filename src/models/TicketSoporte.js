const { DataTypes } = require('sequelize');
const sequelize = require('../bbdd/conect');

const TicketSoporte = sequelize.define('TicketSoporte', {
  ticket_soporte_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  transaccion_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  usuario_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  usuario_administrador_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  fecha: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'TicketSoporte',
  timestamps: false
});

const TicketSoporte = sequelize.define('TicketSoporte', {
    ticket_soporte_id:{
        type:DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    transaccion_id:{
        type: DataTypes.UUID,
        allowNull: false
    },
    usuario_id:{
        type: DataTypes.UUID,
        allowNull: false
    },
    usuario_administrador_id:{
        type: DataTypes.UUID,
        allowNull: true
    },
    fecha:{
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
},{
    tableName: 'TicketSoporte',
    timestamps: false
});

module.exports = TicketSoporte;