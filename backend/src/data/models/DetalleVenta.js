const { DataTypes } = require('sequelize');
const { sequelize } = require('../db');

const DetalleVenta = sequelize.define('DetalleVenta', {
  id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  venta_id: { type: DataTypes.BIGINT, allowNull: false },
  producto_id: { type: DataTypes.BIGINT, allowNull: false },
  cantidad: { type: DataTypes.INTEGER, allowNull: false },
  precio_unitario: { type: DataTypes.DECIMAL(10, 2), allowNull: false }
}, {
  tableName: 'detalle_venta',
  timestamps: false,
});

module.exports = DetalleVenta;