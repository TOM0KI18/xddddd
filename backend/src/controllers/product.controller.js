// src/controllers/product.controller.js
const productService = require('../services/product.service');

const getProducts = async (req, res, next) => {
  try { res.json(await productService.getProducts()); } catch (error) { next(error); }
};

const createProduct = async (req, res, next) => {
  try { res.status(201).json(await productService.createProduct(req.body)); } catch (error) { next(error); }
};

const updateProduct = async (req, res, next) => {
  try { res.json(await productService.updateProduct(req.params.id, req.body)); } catch (error) { next(error); }
};

const deleteProduct = async (req, res, next) => {
  try { res.json(await productService.deleteProduct(req.params.id)); } catch (error) { next(error); }
};

const decreaseStock = async (req, res, next) => {
  try { res.json(await productService.decreaseStock(req.params.id, req.body.quantity)); } catch (error) { next(error); }
};

module.exports = { 
  getProducts, 
  createProduct, 
  updateProduct, 
  deleteProduct, 
  decreaseStock 
};