import * as salesService from '../services/sales.service.js';
import { asyncHandler } from '../middlewares/error.middleware.js';

// GET /api/sales
export const list = asyncHandler(async (req, res) => {
  const sales = await salesService.getSales();
  res.json(sales);
});

// POST /api/sales  { items: [{ id, qty }] }
export const create = asyncHandler(async (req, res) => {
  const result = await salesService.createSale(req.body.items);
  res.status(201).json(result);
});
