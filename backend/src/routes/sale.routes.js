// backend/src/routes/sale.routes.js
const express = require('express');
const router = express.Router();
const Sale = require('../data/models/Sale');

// Obtener todas las ventas
router.get('/', async (req, res) => {
  try {
    const sales = await Sale.findAll({ order: [['date', 'DESC']] });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Registrar una nueva venta
router.post('/', async (req, res) => {
  try {
    const { items, discount } = req.body;
    
    // Calculamos el total
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal - (Number(discount) || 0);

    // Generamos un código de venta (ej: V-1234)
    const code = `V-${Math.floor(Math.random() * 10000)}`;

    const newSale = await Sale.create({
      code,
      total,
      discount: Number(discount) || 0,
      items,
      seller: 'Orlando'
    });

    res.status(201).json(newSale);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;