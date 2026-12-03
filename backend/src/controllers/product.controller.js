// src/controllers/product.controller.js
const productService = require('../services/product.service');

const getProducts = async (req, res, next) => {
  try {
    const data = await productService.getProducts();
    res.json(data);
  } catch (error) { next(error); }
};

const getProductById = async (req, res, next) => {
  try {
    const data = await productService.getProductById(req.params.id);
    res.json(data);
  } catch (error) { next(error); }
};

const createProduct = async (req, res, next) => {
  try {
    const data = await productService.createProduct(req.body);
    res.status(201).json(data);
  } catch (error) { next(error); }
};

const updateProduct = async (req, res, next) => {
  try {
    const data = await productService.updateProduct(req.params.id, req.body);
    res.json(data);
  } catch (error) { next(error); }
};

const deleteProduct = async (req, res, next) => {
  try {
    const data = await productService.deleteProduct(req.params.id);
    res.json(data);
  } catch (error) { next(error); }
};

const restockProduct = async (req, res, next) => {
  try {
    const data = await productService.restockProduct(req.params.id, req.body.quantity);
    res.json(data);
  } catch (error) { next(error); }
};
const decreaseStock = async (req, res, next) => {
  try {
    const data = await productService.decreaseStock(req.params.id, req.body.quantity);
    res.json(data);
  } catch (error) { next(error); }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  restockProduct,
  decreaseStock
};