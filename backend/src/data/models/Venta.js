const { DataTypes } = require('sequelize');
const { sequelize } = require('../db');

const Venta = sequelize.define('Venta', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  fecha: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  estado: { type: DataTypes.STRING(30), defaultValue: 'completada' },
  usuario_id: { type: DataTypes.BIGINT, allowNull: false }
}, {
  tableName: 'venta',
  timestamps: false,
});

module.exports = Venta;