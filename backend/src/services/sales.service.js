import { db } from '../data/db.js';
import { ApiError } from './errors.js';

function currentTime() {
  const now = new Date();
  return String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
}

export async function getSales() {
  return [...db.sales];
}

export async function createSale(items) {
  for (const item of items) {
    const product = db.products.find((entry) => entry.id === Number(item.id));
    if (!product) throw ApiError.badRequest(`El producto con id ${item.id} no existe`);
    if (product.stock < item.qty) {
      throw ApiError.badRequest(`Stock insuficiente para "${product.nombre}"`);
    }
  }

  const total = items.reduce((sum, item) => {
    const product = db.products.find((entry) => entry.id === Number(item.id));
    return sum + product.precio * item.qty;
  }, 0);

  const articulos = items.reduce((sum, item) => sum + item.qty, 0);
  const nextNumber =
    db.sales.reduce((max, sale) => Math.max(max, parseInt(sale.id.replace('V-', ''), 10) || 0), 1048) + 1;

  const sale = {
    id: `V-${nextNumber}`,
    fecha: `Hoy, ${currentTime()}`,
    cliente: 'Consumidor final',
    articulos,
    metodo: 'Efectivo',
    total,
    estado: 'Pagada',
    esHoy: true
  };

  items.forEach((item) => {
    const product = db.products.find((entry) => entry.id === Number(item.id));
    product.stock -= item.qty;
  });

  db.sales.unshift(sale);
  return { sale, products: [...db.products] };
}
