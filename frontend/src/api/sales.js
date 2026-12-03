// src/api/sales.js — versión conectada
import { api } from './client';

export const getSales  = ()     => api.get('/sales');
export const createSale = (items) => api.post('/sales', { items });