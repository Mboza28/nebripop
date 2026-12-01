const { DataTypes } = require('sequelize');
const sequelize = require('../bbdd/conect');

const UsuarioLogro = sequelize.define('UsuarioLogro', {
  usuario_logro_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  usuario_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  logro_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  fecha_obtencion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false,
  },
},{
  tableName: 'Usuario_Logro',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['usuario_id', 'logro_id'],
    },
  ],
});

module.exports = UsuarioLogro;