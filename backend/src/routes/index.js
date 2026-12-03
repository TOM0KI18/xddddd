import { Router } from 'express';
import authRoutes from './auth.routes.js';
import productRoutes from './products.routes.js';
import saleRoutes from './sales.routes.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = Router();

// Ruta pública para verificar que la API responde
router.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// Rutas públicas de autenticación
router.use('/auth', authRoutes);

// Todo lo que sigue requiere token
router.use(requireAuth);

router.use('/products', productRoutes);
router.use('/sales', saleRoutes);

export default router;
