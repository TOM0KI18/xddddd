import { useMemo, useState } from 'react';
import { useInventory } from '../context/InventoryContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Icon from '../components/Icon.jsx';
import EmptyState from '../components/EmptyState.jsx';
import PageLoader from '../components/PageLoader.jsx';
import { categoryColors, formatCurrency, getInitials, todayLabel } from '../utils/format.js';

export default function SalesPage() {
  const { products, loading, registerSale } = useInventory();
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const catalog = useMemo(
    () =>
      products.filter((product) => {
        const term = query.trim().toLowerCase();
        return (
          !term ||
          product.nombre.toLowerCase().includes(term) ||
          product.sku.toLowerCase().includes(term)
        );
      }),
    [products, query]
  );

  const cartItems = cart
    .map((item) => ({ ...item, product: products.find((product) => product.id === item.id) }))
    .filter((item) => item.product);

  const count = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.product.precio * item.qty, 0);

  const addToCart = (product) => {
    if (product.stock <= 0) return;
    const existing = cart.find((item) => item.id === product.id);

    if (existing) {
      if (existing.qty >= product.stock) {
        showToast('Stock insuficiente para agregar más unidades', 'error');
        return;
      }
      setCart((prev) => prev.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item)));
    } else {
      setCart((prev) => [...prev, { id: product.id, qty: 1 }]);
    }
  };

  const changeQty = (id, delta) => {
    const item = cart.find((entry) => entry.id === id);
    const product = products.find((entry) => entry.id === id);
    if (!item || !product) return;

    const nextQty = item.qty + delta;
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((entry) => entry.id !== id));
    } else if (nextQty > product.stock) {
      showToast(`Stock insuficiente: quedan ${product.stock} unidades`, 'error');
    } else {
      setCart((prev) => prev.map((entry) => (entry.id === id ? { ...entry, qty: nextQty } : entry)));
    }
  };

  const removeItem = (id) => {
    setCart((prev) => prev.filter((entry) => entry.id !== id));
  };

  const handleConfirm = async () => {
    if (cartItems.length === 0) return;
    setSubmitting(true);
    try {
      const sale = await registerSale(cartItems);
      showToast(`Venta ${sale.id} registrada por ${formatCurrency(sale.total)}`);
      setCart([]);
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Registrar venta</h2>
          <p>Busca productos, arma el carrito y confirma la venta.</p>
        </div>
        <span className="date-chip">
          <Icon name="calendar" size={14} />
          {todayLabel()}
        </span>
      </div>

      <div className="venta-layout">
        <div className="card venta-catalogo">
          <div className="card-head">
            <div className="card-head-text">
              <h3>Catálogo</h3>
              <p>Selecciona un producto para agregarlo al carrito.</p>
            </div>
            <label className="search-box">
              <Icon name="search" size={15} />
              <input
                type="text"
                placeholder="Buscar producto..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
          </div>

          <div className="product-list">
            {catalog.length === 0 ? (
              <EmptyState small icon="search" title="Sin productos" text="Prueba con otra búsqueda." />
            ) : (
              catalog.map((product) => {
                const [background, color] = categoryColors[product.categoria] || ['#EEF2F7', '#334155'];
                const agotado = product.stock === 0;

                return (
                  <div className="list-item" key={product.id}>
                    <div className="product-avatar" style={{ background, color }}>
                      {getInitials(product.nombre)}
                    </div>
                    <div className="list-item-info">
                      <span className="product-name">{product.nombre}</span>
                      <span className="product-sku">
                        {product.sku} · {product.categoria}
                      </span>
                    </div>
                    <div className="list-item-side">
                      <div className="list-item-price">
                        {formatCurrency(product.precio)}
                        <small className={agotado ? 'text-danger' : product.stock <= product.min ? 'text-warn' : ''}>
                          {agotado ? 'Agotado' : `${product.stock} en stock`}
                        </small>
                      </div>
                      <button
                        type="button"
                        className="add-btn"
                        disabled={agotado}
                        title="Agregar al carrito"
                        onClick={() => addToCart(product)}
                      >
                        <Icon name="plus" size={16} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <aside className="card carrito">
          <div className="card-head">
            <div className="card-head-text">
              <h3>Carrito</h3>
              <p>
                {count} artículo{count === 1 ? '' : 's'}
              </p>
            </div>
            <span className="count-pill">{count}</span>
          </div>

          {cartItems.length === 0 ? (
            <EmptyState icon="cart" title="Tu carrito está vacío" text="Agrega productos desde el catálogo." />
          ) : (
            <div className="cart-items">
              {cartItems.map((item) => {
                const [background, color] = categoryColors[item.product.categoria] || ['#EEF2F7', '#334155'];

                return (
                  <div className="cart-item" key={item.id}>
                    <div className="product-avatar sm" style={{ background, color }}>
                      {getInitials(item.product.nombre)}
                    </div>
                    <div className="cart-item-info">
                      <span className="product-name">{item.product.nombre}</span>
                      <span className="product-sku">{formatCurrency(item.product.precio)} c/u</span>
                    </div>
                    <div className="qty">
                      <button type="button" onClick={() => changeQty(item.id, -1)} aria-label="Restar">
                        −
                      </button>
                      <span>{item.qty}</span>
                      <button type="button" onClick={() => changeQty(item.id, 1)} aria-label="Sumar">
                        +
                      </button>
                    </div>
                    <div className="cart-item-total">
                      {formatCurrency(item.product.precio * item.qty)}
                    </div>
                    <button
                      type="button"
                      className="icon-btn sm danger"
                      onClick={() => removeItem(item.id)}
                      aria-label="Quitar"
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <div className="cart-summary">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Descuento</span>
              <span>{formatCurrency(0)}</span>
            </div>
            <div className="summary-row total">
              <span>Total a pagar</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <button
              type="button"
              className="btn btn-success btn-lg btn-block"
              disabled={cartItems.length === 0 || submitting}
              onClick={handleConfirm}
            >
              <Icon name="check" size={18} />
              {submitting ? 'Procesando...' : 'Confirmar Venta'}
            </button>
            <p className="secure-note">
              <Icon name="shield" size={12} />
              Transacción segura · IVA incluido
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
