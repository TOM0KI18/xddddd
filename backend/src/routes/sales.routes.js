import { Router } from 'express';
import { list, create } from '../controllers/sales.controller.js';
import { validateSale } from '../middlewares/validate.middleware.js';

const router = Router();

router.get('/', list);
router.post('/', validateSale, create);

export default router;
