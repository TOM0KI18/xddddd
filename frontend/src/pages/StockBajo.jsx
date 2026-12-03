import { useEffect, useState } from 'react';
import { api, notifyDataChanged } from '../api/client';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { IconAlert, IconPlus } from '../components/Icons';
import { categoryColor, initials, money } from '../utils/format';

export default function StockBajo() {
  const toast = useToast();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  async function load() {
    try {
      const data = await api.products();
      const list = Array.isArray(data) ? data : [];
      const lowStock = list.filter(p => Number(p.stock) <= Number(p.stock_minimo));
      setProducts(lowStock);
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function restock(product) {
    if (!isAdmin) return;
    setBusyId(product.id);
    try {
      await api.updateProduct(product.id, {
        nombre: product.nombre,
        sku: product.sku,
        categoria: product.categoria,
        precio: Number(product.precio),
        stock: product.stock + 10,
        stock_minimo: Number(product.stock_minimo)
      });
      toast(`Se agregaron 10 unidades a ${product.nombre}`);
      await load();
      notifyDataChanged();
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Stock bajo</h1>
          <p>Productos por debajo del stock mínimo.</p>
        </div>
      </div>

      <div className="stats">
        <div className="stat"><span>Productos en alerta</span><strong className="text-warn">{products.length}</strong></div>
        <div className="stat"><span>Agotados</span><strong className="text-danger">{products.filter(p => p.stock === 0).length}</strong></div>
        <div className="stat"><span>Unidades faltantes</span><strong>{products.reduce((sum, p) => sum + Math.max(Number(p.stock_minimo) - Number(p.stock), 0), 0)}</strong></div>
      </div>

      <section className="card">
        <div className="table-head"><h2>Alertas de inventario</h2></div>

        {loading ? (
          <div className="inline-loading">Cargando...</div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div className="cart-empty-icon"><IconAlert size={24} /></div>
            <strong>Todo el inventario está completo</strong>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Mínimo</th><th>Estado</th>{isAdmin && <th>Acción</th>}</tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const [background, color] = categoryColor(product.categoria || 'General');
                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="cell-product">
                          <div className="product-avatar" style={{ background, color }}>{initials(product.nombre)}</div>
                          <div>
                            <div className="cell-name">{product.nombre}</div>
                            <div className="cell-sub">{product.sku}</div>
                          </div>
                        </div>
                      </td>
                      <td>{product.categoria}</td>
                      <td className="cell-money">{money(product.precio)}</td>
                      <td><strong>{product.stock}</strong></td>
                      <td>{product.stock_minimo}</td>
                      <td><span className={`badge-pill ${product.stock === 0 ? 'badge-danger' : 'badge-warn'}`}>{product.stock === 0 ? 'Agotado' : 'Bajo'}</span></td>
                      {isAdmin && (
                        <td>
                          <button className="btn btn-soft" onClick={() => restock(product)} disabled={busyId === product.id}>
                            <IconPlus size={14} /> {busyId === product.id ? '...' : 'Reponer'}
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}