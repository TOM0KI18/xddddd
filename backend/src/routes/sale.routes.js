const express = require('express');
const router = express.Router();
const { sequelize } = require('../data/db');
const { Venta, DetalleVenta, Producto, Usuario } = require('../data/models/index');

router.get('/', async (req, res) => {
  try {
    const ventas = await Venta.findAll({
      order: [['fecha', 'DESC']],
      include: [
        { model: DetalleVenta, as: 'detalles', include: [Producto] },
        { model: Usuario }
      ]
    });
    res.json(ventas);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { items, discount, usuarioId } = req.body;
    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0) - (Number(discount) || 0);

    const nuevaVenta = await Venta.create({ 
      total, 
      estado: 'completada', 
      usuario_id: usuarioId || 1 
    }, { transaction: t });

    for (const item of items) {
      await DetalleVenta.create({
        venta_id: nuevaVenta.id,
        producto_id: item.productId,
        cantidad: item.quantity,
        precio_unitario: item.price
      }, { transaction: t });

      const producto = await Producto.findByPk(item.productId, { transaction: t });
      if (producto) {
        producto.stock -= item.quantity;
        await producto.save({ transaction: t });
      }
    }

    await t.commit();
    res.status(201).json(nuevaVenta);
  } catch (error) {
    await t.rollback();
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;