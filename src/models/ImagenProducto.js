const { DataTypes } = require('sequelize');
const sequelize = require('../bbdd/conect');

const ImagenProducto = sequelize.define('ImagenProducto', {
  imagen_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  producto_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  url: {
    type: DataTypes.STRING(200),
    allowNull: false
  }
}, {
  tableName: 'ImagenProducto',
  timestamps: false
});

    },
    producto_id:{
        type: DataTypes.UUID,
        allowNull: false
    },
    url:{
        type: DataTypes.STRING(500),
        allowNull: false,
    },
    orden:{
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
},{
    tableName: 'ImagenProducto',
    timestamps: false
});

module.exports = ImagenProducto;