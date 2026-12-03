import { ApiError } from '../services/errors.js';

// Valida el cuerpo al crear o actualizar un producto.
export function validateProduct(req, res, next) {
  const { nombre, sku, categoria, precio, stock, min } = req.body ?? {};
  const errores = [];

  if (!nombre || !String(nombre).trim()) errores.push('el nombre es obligatorio');
  if (!sku || !String(sku).trim()) errores.push('el SKU es obligatorio');
  if (!categoria || !String(categoria).trim()) errores.push('la categoría es obligatoria');
  if (precio === undefined || Number.isNaN(Number(precio)) || Number(precio) < 0) {
    errores.push('el precio debe ser un número mayor o igual a 0');
  }
  if (stock === undefined || !Number.isInteger(Number(stock)) || Number(stock) < 0) {
    errores.push('el stock debe ser un número entero mayor o igual a 0');
  }
  if (min === undefined || !Number.isInteger(Number(min)) || Number(min) < 0) {
    errores.push('el stock mínimo debe ser un número entero mayor o igual a 0');
  }

  if (errores.length) return next(ApiError.badRequest(`Datos inválidos: ${errores.join('; ')}`));
  next();
}

// Valida el cuerpo al registrar una venta: { items: [{ id, qty }] }.
export function validateSale(req, res, next) {
  const { items } = req.body ?? {};

  if (!Array.isArray(items) || items.length === 0) {
    return next(ApiError.badRequest('La venta debe incluir al menos un producto'));
  }

  for (const item of items) {
    if (!Number.isInteger(Number(item?.id)) || !Number.isInteger(Number(item?.qty)) || Number(item.qty) < 1) {
      return next(ApiError.badRequest('Cada item debe tener { id, qty } con qty mayor o igual a 1'));
    }
  }

  next();
}

// Valida el cuerpo al reabastecer: { quantity } (opcional, por defecto 10).
export function validateRestock(req, res, next) {
  const { quantity } = req.body ?? {};

  if (quantity !== undefined && (!Number.isInteger(Number(quantity)) || Number(quantity) < 1)) {
    return next(ApiError.badRequest('La cantidad debe ser un número entero mayor o igual a 1'));
  }

  next();
}
