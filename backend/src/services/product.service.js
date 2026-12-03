// src/services/product.service.js
const { Op } = require('sequelize');
const Product = require('../data/models/Product');

function notFound(msg) { const e = new Error(msg); e.status = 404; return e; }
function conflict(msg) { const e = new Error(msg); e.status = 409; return e; }

async function getProducts() {
  return await Product.findAll({ order: [['createdAt', 'DESC']] });
}

async function getProductById(id) {
  const product = await Product.findByPk(id);
  if (!product) throw notFound('Producto no encontrado');
  return product;
}

async function createProduct(data) {
  const sku = String(data.sku).trim().toUpperCase();
  const duplicated = await Product.findOne({ where: { sku } });
  if (duplicated) throw conflict(`El SKU "${sku}" ya existe`);

  return await Product.create({
    nombre: String(data.nombre).trim(),
    sku,
    categoria: String(data.categoria).trim(),
    precio: Number(data.precio),
    stock: Number(data.stock),
    min: Number(data.min)
  });
}

async function updateProduct(id, data) {
  const product = await getProductById(id);
  const sku = String(data.sku).trim().toUpperCase();

  const duplicated = await Product.findOne({
    where: { sku, id: { [Op.ne]: id } }
  });
  if (duplicated) throw conflict(`El SKU "${sku}" ya existe en otro producto`);

  await product.update({
    nombre: String(data.nombre).trim(),
    sku,
    categoria: String(data.categoria).trim(),
    precio: Number(data.precio),
    stock: Number(data.stock),
    min: Number(data.min)
  });

  return product;
}

async function deleteProduct(id) {
  const product = await getProductById(id);
  await product.destroy();
  return { ok: true, message: 'Producto eliminado' };
}

async function restockProduct(id, quantity = 10) {
  const product = await getProductById(id);
  product.stock += Number(quantity);
  await product.save();
  return product;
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

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  restockProduct,
  decreaseStock
};