// src/routes/category.routes.js
const express = require('express');
const router = express.Router();
const Category = require('../data/models/Category');

router.get('/', async (req, res) => {
  try {
    const categories = await Category.findAll({ order: [['nombre', 'ASC']] });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener categorías' });
  }
});

module.exports = router;