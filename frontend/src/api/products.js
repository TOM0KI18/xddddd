// src/api/products.js
import { api } from './client';

export const getProducts    = ()        => api.get('/products');
export const createProduct  = (data)    => api.post('/products', data);
export const updateProduct  = (id, d)   => api.put(`/products/${id}`, d);
export const deleteProduct  = (id)      => api.delete(`/products/${id}`);

// Modificado para enviar la cantidad
export const restockProduct = (id, quantity = 10) => 
  api.post(`/products/${id}/restock`, { quantity });

// NUEVO: Para cuando vendas o disminuyas stock
export const decreaseStock = (id, quantity) => 
  api.patch(`/products/${id}/decrease`, { quantity });