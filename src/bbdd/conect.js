const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  'nebripop_bd',
  'root',
  '',
  {
    host:'localhost',
    dialect:'mysql'
  }  
)

module.exports = sequelize;



