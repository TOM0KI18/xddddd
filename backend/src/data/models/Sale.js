// backend/src/data/models/Sale.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../db');

const Sale = sequelize.define('Sale', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  code: { type: DataTypes.STRING, allowNull: false },
  total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  discount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  seller: { type: DataTypes.STRING, defaultValue: 'Orlando' },
  items: { type: DataTypes.JSONB, allowNull: false } // Guardamos los productos vendidos como JSON
}, {
  tableName: 'sales',
  timestamps: false
});

module.exports = Sale;