import { useEffect, useMemo, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { api, notifyDataChanged } from '../api/client';
import { useToast } from '../context/ToastContext';
import { IconCart, IconMinus, IconPlus, IconSearch, IconShield, IconCheck, IconTrash } from '../components/Icons';
import { categoryColor, initials, money } from '../utils/format';

export default function Ventas() {
  const outlet = useOutletContext();
  const today = outlet?.today || '';
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState('0');
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSearch(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    api.products()
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch((error) => toast(error.message, 'error'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return products;
    return products.filter((product) =>
      [product.nombre, product.sku, product.categoria].some((field) =>
        String(field || '').toLowerCase().includes(term)
      )
    );
  }, [products, search]);

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountValue = Math.min(Math.max(Number(discount) || 0, 0), subtotal);
  const total = subtotal - discountValue;

  function addToCart(product) {
    if (product.stock <= 0) {
      toast(`${product.nombre} está agotado`, 'error');
      return;
    }

    const existing = cart.find((item) => item.productId === product.id);
    const currentQuantity = existing ? existing.quantity : 0;

    if (currentQuantity >= product.stock) {
      toast(`Solo hay ${product.stock} unidades de ${product.nombre}`, 'error');
      return;
    }

    if (existing) {
      setCart((current) =>
        current.map((item) =>
          item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      setCart((current) => [
        ...current,
        {
          productId: product.id,
          name: product.nombre,
          price: Number(product.precio),
          quantity: 1,
          stock: product.stock
        }
      ]);
    }
  }

  function changeQuantity(productId, delta) {
    setCart((current) =>
      current
        .map((item) => {
          if (item.productId !== productId) return item;
          const next = item.quantity + delta;
          if (next <= 0) return null;
          if (next > item.stock) {
            toast(`Solo hay ${item.stock} unidades de ${item.name}`, 'error');
            return item;
          }
          return { ...item, quantity: next };
        })
        .filter(Boolean)
    );
  }

  function removeItem(productId) {
    setCart((current) => current.filter((item) => item.productId !== productId));
  }

  async function confirmSale() {
    if (cart.length === 0) return toast('Agrega productos al carrito', 'error');

    setBusy(true);
    try {
      // 1. Guardamos la venta en el historial
      await api.post('/sales', {
        items: cart.map(item => ({ name: item.name, quantity: item.quantity, price: item.price })),
        discount: Number(discount)
      });

      // 2. Restamos el stock en la BD
      for (const item of cart) {
        await api.decreaseStock(item.productId, item.quantity);
      }

      toast(`Venta registrada correctamente`);
      setCart([]);
      setDiscount('0');
      
      const refreshed = await api.products();
      setProducts(Array.isArray(refreshed) ? refreshed : []);
      notifyDataChanged();
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Registrar venta</h1>
          <p>Busca productos, arma el carrito y confirma la venta.</p>
        </div>
        <span className="date-pill">
          <IconCalendar />
          {today}
        </span>
      </div>

      <div className="sales-grid">
        <section className="card catalog-card">
          <div className="catalog-head">
            <div>
              <h2>Catálogo</h2>
              <p>Selecciona un producto para agregarlo al carrito.</p>
            </div>
            <div className="search-box">
              <IconSearch size={16} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar producto..."
                aria-label="Buscar producto en el catálogo"
              />
            </div>
          </div>

          {loading ? (
            <div className="inline-loading">Cargando productos...</div>
          ) : filtered.length === 0 ? (
            <div className="empty-inline">No se encontraron productos para “{search}”.</div>
          ) : (
            <div className="product-list">
              {filtered.map((product) => {
                const [background, color] = categoryColor(product.categoria || 'General');
                return (
                  <div className="product-row" key={product.id}>
                    <div className="product-avatar" style={{ background, color }}>
                      {initials(product.nombre)}
                    </div>
                    <div className="product-info">
                      <div className="product-name">{product.nombre}</div>
                      <div className="product-meta">
                        {product.sku} · {product.categoria}
                      </div>
                    </div>
                    <div className="product-price">
                      <div>{money(product.precio)}</div>
                      <div className={`product-stock ${product.stock === 0 ? 'stock-out' : product.stock <= product.min ? 'stock-low' : ''}`}>
                        {product.stock === 0 ? 'Agotado' : `${product.stock} en stock`}
                      </div>
                    </div>
                    <button
                      className="add-btn"
                      onClick={() => addToCart(product)}
                      disabled={product.stock === 0}
                      title={product.stock === 0 ? 'Sin stock' : 'Agregar al carrito'}
                    >
                      <IconPlus size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <aside className="card cart-card">
          <div className="cart-head">
            <div>
              <h2>Carrito</h2>
              <p>{count} {count === 1 ? 'artículo' : 'artículos'}</p>
            </div>
            <span className="cart-count">{count}</span>
          </div>

          {cart.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-icon">
                <IconCart size={24} />
              </div>
              <strong>Tu carrito está vacío</strong>
              <p>Agrega productos desde el catálogo.</p>
            </div>
          ) : (
            <div className="cart-items">
              {cart.map((item) => (
                <div className="cart-item" key={item.productId}>
                  <div className="cart-item-info">
                    <strong>{item.name}</strong>
                    <span>{money(item.price)} c/u</span>
                  </div>
                  <div className="qty">
                    <button type="button" onClick={() => changeQuantity(item.productId, -1)} aria-label="Restar">
                      <IconMinus size={14} />
                    </button>
                    <span>{item.quantity}</span>
                    <button type="button" onClick={() => changeQuantity(item.productId, 1)} aria-label="Sumar">
                      <IconPlus size={14} />
                    </button>
                  </div>
                  <div className="cart-item-total">{money(item.price * item.quantity)}</div>
                  <button className="cart-remove" type="button" onClick={() => removeItem(item.productId)} aria-label="Quitar">
                    <IconTrash size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="cart-totals">
            <div className="totals-row">
              <span>Subtotal</span>
              <span>{money(subtotal)}</span>
            </div>
            <div className="totals-row discount-row">
              <span>Descuento (Bs.)</span>
              <input
                className="discount-input"
                type="number"
                min="0"
                max={subtotal}
                step="0.01"
                value={discount}
                onChange={(event) => setDiscount(event.target.value)}
                disabled={cart.length === 0}
              />
            </div>
            <div className="totals-row total-row">
              <span>Total a pagar</span>
              <strong>{money(total)}</strong>
            </div>
          </div>

          <div className="cart-foot">
            <button className="btn btn-green" onClick={confirmSale} disabled={busy || cart.length === 0}>
              <IconCheck size={18} />
              {busy ? 'Procesando...' : 'Confirmar Venta'}
            </button>
            <div className="secure-note">
              <IconShield size={14} />
              Transacción segura · IVA incluido
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}

function IconCalendar() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}