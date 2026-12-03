const { DataTypes } = require('sequelize');
const { sequelize } = require('../db');

const EntradaMercaderia = sequelize.define('EntradaMercaderia', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  fecha: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  cantidad: { type: DataTypes.INTEGER, allowNull: false },
  producto_id: { type: DataTypes.BIGINT, allowNull: false },
  usuario_id: { type: DataTypes.BIGINT, allowNull: false }
}, {
  tableName: 'entrada_mercaderia',
  timestamps: false,
});

module.exports = EntradaMercaderia;