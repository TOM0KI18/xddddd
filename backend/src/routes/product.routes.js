// src/routes/product.routes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/product.controller');

router.get('/', ctrl.getProducts);
// router.get('/:id', ctrl.getProductById); // <-- Si no tienes esta función en el controlador, coméntala o bórrala
router.post('/', ctrl.createProduct);
router.put('/:id', ctrl.updateProduct);
router.patch('/:id/decrease', ctrl.decreaseStock);
router.delete('/:id', ctrl.deleteProduct);

module.exports = router;