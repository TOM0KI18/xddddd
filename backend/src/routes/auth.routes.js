const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

router.post('/login', authController.login);
router.get('/me', authController.me);
router.post('/logout', authController.logout);

// Rutas de administración de usuarios
router.get('/users', authController.getUsers);
router.post('/users', authController.createUser);
router.put('/users/:id', authController.updateUser);
router.patch('/users/:id/toggle', authController.toggleUserStatus); // NUEVA RUTA

module.exports = router;