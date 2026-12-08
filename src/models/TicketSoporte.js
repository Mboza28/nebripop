const { DataTypes } = require('sequelize');
const sequelize = require('../bbdd/conect');

const TicketSoporte = sequelize.define('TicketSoporte', {
  ticket_soporte_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  asunto: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  estado: {
    type: DataTypes.ENUM('abierto', 'en_proceso', 'cerrado'),
    allowNull: false,
    defaultValue: 'abierto'
  },
  respuesta: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  transaccion_id: {
    type: DataTypes.UUID,
    allowNull: true
  },
  usuario_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  usuario_administrador_id: {
    type: DataTypes.UUID,
    allowNull: true
  },
  fecha: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'TicketSoporte',
  timestamps: false
});

module.exports = TicketSoporte;