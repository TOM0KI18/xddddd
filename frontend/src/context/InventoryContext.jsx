// src/context/InventoryContext.jsx
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as productsApi from '../api/products.js';

const InventoryContext = createContext(null);

export function InventoryProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const nextProducts = await productsApi.getProducts();
      setProducts(nextProducts);
    } catch (error) {
      console.error("Error cargando productos:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addProduct = useCallback(async (data) => {
    const product = await productsApi.createProduct(data);
    setProducts((prev) => [product, ...prev]);
    return product;
  }, []);

  const updateProduct = useCallback(async (id, data) => {
    const product = await productsApi.updateProduct(id, data);
    setProducts((prev) => prev.map((item) => (item.id === id ? product : item)));
    return product;
  }, []);

  const deleteProduct = useCallback(async (id) => {
    await productsApi.deleteProduct(id);
    setProducts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const restock = useCallback(async (id, quantity = 10) => {
    const product = await productsApi.restockProduct(id, quantity);
    setProducts((prev) => prev.map((item) => (item.id === id ? product : item)));
    return product;
  }, []);

  const value = useMemo(
    () => ({
      products,
      sales: [],
      loading,
      refresh,
      addProduct,
      updateProduct,
      deleteProduct,
      restock,
    }),
    [products, loading, refresh, addProduct, updateProduct, deleteProduct, restock]
  );

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
}

export const useInventory = () => useContext(InventoryContext);