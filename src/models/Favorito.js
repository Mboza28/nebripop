const { DataTypes } = require('sequelize');
const sequelize = require('../bbdd/conect');

const Favorito = sequelize.define('Favorito', {
  favorito_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  usuario_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  producto_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  creado_en: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false,
  },
}, {
  tableName: 'Favorito',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['usuario_id', 'producto_id'],
    },
  ],
});

module.exports = Favorito;