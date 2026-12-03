// src/routes/auth.routes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

router.post('/login', authController.login);
router.get('/me', authController.me);
router.post('/logout', authController.logout);

// Nuevas rutas para gestión de usuarios
router.get('/users', authController.getUsers);
router.post('/users', authController.createUser);
router.put('/users/:id', authController.updateUser); // NUEVA
router.delete('/users/:id', authController.deleteUser); // NUEVA

module.exports = router;