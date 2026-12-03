// src/routes/product.routes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/product.controller');

router.get('/', ctrl.getProducts);
router.get('/:id', ctrl.getProductById);
router.post('/', ctrl.createProduct);
router.put('/:id', ctrl.updateProduct);
router.post('/:id/restock', ctrl.restockProduct);
router.delete('/:id', ctrl.deleteProduct);
router.patch('/:id/decrease', ctrl.decreaseStock);

module.exports = router;