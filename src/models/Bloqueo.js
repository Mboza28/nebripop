const { DataTypes } = require('sequelize');
const sequelize = require('../bbdd/conect');

const Bloqueo = sequelize.define('Bloqueo', {
  bloqueo_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  usuario_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  usuario_bloqueado_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  motivo: {
    type: DataTypes.STRING(250),
    allowNull: true,
  },
  fecha: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false,
  },
}, {
  tableName: 'Bloqueo',
  timestamps: false,
});

module.exports = Bloqueo;