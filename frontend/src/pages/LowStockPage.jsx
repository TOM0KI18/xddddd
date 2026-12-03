import { useNavigate } from 'react-router-dom';
import { useInventory } from '../context/InventoryContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Icon from '../components/Icon.jsx';
import PageLoader from '../components/PageLoader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { categoryColors, formatCurrency, getInitials } from '../utils/format.js';

export default function LowStockPage() {
  const { products, loading, restock } = useInventory();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const lowProducts = products.filter((product) => product.stock <= product.min);

  const handleRestock = async (product) => {
    try {
      await restock(product.id, 10);
      showToast(`Se agregaron 10 unidades a "${product.nombre}"`);
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const handleOrder = () => {
    showToast(`Orden de compra generada para ${lowProducts.length} productos`, 'info');
  };

  if (loading) return <PageLoader />;

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Alertas de stock bajo</h2>
          <p>Productos que necesitan reposición inmediata.</p>
        </div>
        <button type="button" className="btn btn-outline" onClick={handleOrder} disabled={lowProducts.length === 0}>
          <Icon name="plus" />
          <span>Generar orden de compra</span>
        </button>
      </div>

      <div className="alert-banner">
        <div className="alert-icon">
          <Icon name="alert" size={19} />
        </div>
        <div>
          <strong>{lowProducts.length} productos por debajo del stock mínimo</strong>
          <p>Reabastecer a tiempo evita pérdidas de venta. Prioriza los artículos agotados.</p>
        </div>
        <button type="button" className="btn btn-sm btn-danger-soft" onClick={() => navigate('/productos')}>
          Ver catálogo
        </button>
      </div>

      {lowProducts.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="check"
            title="Todo en orden"
            text="Ningún producto está por debajo del stock mínimo."
          />
        </div>
      ) : (
        <div className="stock-grid">
          {lowProducts.map((product) => {
            const progress = Math.min(100, (product.stock / Math.max(product.min, 1)) * 100);
            const agotado = product.stock === 0;
            const [background, color] = categoryColors[product.categoria] || ['#FEE2E2', '#991B1B'];

            return (
              <article className={`stock-card${agotado ? ' is-empty' : ''}`} key={product.id}>
                <div className="stock-card-head">
                  <div className="product-avatar" style={{ background, color }}>
                    {getInitials(product.nombre)}
                  </div>
                  <div className="product-meta">
                    <span className="product-name">{product.nombre}</span>
                    <span className="product-sku">
                      {product.sku} · {product.categoria}
                    </span>
                  </div>
                </div>

                <div className="stock-body">
                  <div className="stock-body-top">
                    <div className="stock-number">
                      {product.stock}
                      <span> unidades</span>
                    </div>
                    <span className="badge badge-danger">{agotado ? 'Agotado' : 'Stock bajo'}</span>
                  </div>
                  <p className="stock-min">Stock mínimo: {product.min} u.</p>
                  <div className="progress">
                    <span style={{ width: `${progress}%` }} />
                  </div>
                </div>

                <div className="stock-foot">
                  <div>
                    <span className="stock-price">{formatCurrency(product.precio)}</span>
                    <small>Precio de venta</small>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger-soft"
                    onClick={() => handleRestock(product)}
                  >
                    <Icon name="refresh" size={15} />
                    Reabastecer
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
