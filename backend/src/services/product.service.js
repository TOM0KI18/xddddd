const Producto = require('../data/models/Producto');
const { Op } = require('sequelize');

async function getProducts() {
  return await Producto.findAll({ where: { activo: true }, order: [['id', 'DESC']] });
}

async function getProductById(id) {
  const product = await Producto.findByPk(id);
  if (!product) throw Object.assign(new Error('Producto no encontrado'), { status: 404 });
  return product;
}

async function createProduct(data) {
  return await Producto.create({
    nombre: String(data.nombre).trim(),
    categoria: String(data.categoria).trim(),
    precio: Number(data.precio),
    stock: Number(data.stock),
    stock_minimo: Number(data.stock_minimo || data.min)
  });
}

async function updateProduct(id, data) {
  const product = await getProductById(id);
  await product.update({
    nombre: String(data.nombre).trim(),
    categoria: String(data.categoria).trim(),
    precio: Number(data.precio),
    stock: Number(data.stock),
    stock_minimo: Number(data.stock_minimo || data.min)
  });
  return product;
}

async function deleteProduct(id) {
  const product = await getProductById(id);
  await product.update({ activo: false }); // Borrado lógico
  return { ok: true, message: 'Producto desactivado' };
}

async function decreaseStock(id, quantity) {
  const product = await getProductById(id);
  const qty = Number(quantity);
  if (qty <= 0) throw Object.assign(new Error('Cantidad inválida'), { status: 400 });
  if (product.stock < qty) throw Object.assign(new Error('Stock insuficiente'), { status: 400 });
  product.stock -= qty;
  await product.save();
  return product;
}

module.exports = { getProducts, createProduct, updateProduct, deleteProduct, decreaseStock };