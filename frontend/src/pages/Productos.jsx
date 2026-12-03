import { useEffect, useMemo, useState } from 'react';
import { api, notifyDataChanged } from '../api/client';
import { useToast } from '../context/ToastContext';
import { IconEdit, IconPlus, IconSearch, IconTrash, IconX } from '../components/Icons';
import { categoryColor, initials, money } from '../utils/format';

// Adaptamos el formulario vacío a los nombres de la BD
const EMPTY_FORM = { nombre: '', sku: '', categoria: '', precio: '', stock: '', min: 5 };
const CATEGORIES = ['Electrónica', 'Accesorios', 'Audio', 'Impresión', 'Otros'];

export default function Productos() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState({ open: false, product: null });
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const data = await api.products();
      // CAMBIO: El backend devuelve el array directo
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      toast(error.message, 'error');
      setProducts([]); // Evita que explote si hay error
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return products;
    return products.filter((product) =>
      // CAMBIO: Usamos nombre, sku, categoria
      [product.nombre, product.sku, product.categoria].some((field) =>
        String(field || '').toLowerCase().includes(term)
      )
    );
  }, [products, search]);

  // CAMBIO: Usamos precio y min según la BD
  const inventoryValue = products.reduce((sum, product) => sum + Number(product.precio) * product.stock, 0);
  const lowStockCount = products.filter((product) => product.stock <= product.min).length;

  function openModal(product = null) {
    setForm(
      product
        ? {
            nombre: product.nombre,
            sku: product.sku,
            categoria: product.categoria,
            precio: String(product.precio),
            stock: String(product.stock),
            min: product.min
          }
        : EMPTY_FORM
    );
    setModal({ open: true, product });
  }

  function onChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        nombre: form.nombre,
        sku: form.sku,
        categoria: form.categoria,
        precio: Number(form.precio),
        stock: Number(form.stock),
        min: Number(form.min)
      };

      if (modal.product) {
        await api.updateProduct(modal.product.id, payload);
        toast('Producto actualizado correctamente');
      } else {
        await api.createProduct(payload);
        toast('Producto creado correctamente');
      }

      setModal({ open: false, product: null });
      await load();
      notifyDataChanged();
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function remove(product) {
    if (!window.confirm(`¿Eliminar "${product.nombre}" del inventario?`)) return;
    try {
      await api.deleteProduct(product.id);
      toast('Producto eliminado correctamente');
      await load();
      notifyDataChanged();
    } catch (error) {
      toast(error.message, 'error');
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Productos</h1>
          <p>Administra tu catálogo, precios y existencias.</p>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <IconPlus size={16} />
          Nuevo producto
        </button>
      </div>

      <div className="stats">
        <div className="stat">
          <span>Productos registrados</span>
          <strong>{products.length}</strong>
        </div>
        <div className="stat">
          <span>Valor del inventario</span>
          <strong>{money(inventoryValue)}</strong>
        </div>
        <div className="stat">
          <span>Con stock bajo</span>
          <strong className={lowStockCount > 0 ? 'text-warn' : ''}>{lowStockCount}</strong>
        </div>
      </div>

      <section className="card">
        <div className="table-head">
          <h2>Catálogo</h2>
          <div className="search-box">
            <IconSearch size={16} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar producto..."
              aria-label="Buscar producto"
            />
          </div>
        </div>

        {loading ? (
          <div className="inline-loading">Cargando productos...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-inline">No hay productos que coincidan con la búsqueda.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Mínimo</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => {
                  const [background, color] = categoryColor(product.categoria || 'General');
                  const stockClass = product.stock === 0 ? 'badge-danger' : product.stock <= product.min ? 'badge-warn' : 'badge-ok';
                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="cell-product">
                          <div className="product-avatar" style={{ background, color }}>
                            {initials(product.nombre)}
                          </div>
                          <div>
                            <div className="cell-name">{product.nombre}</div>
                            <div className="cell-sub">{product.sku}</div>
                          </div>
                        </div>
                      </td>
                      <td>{product.categoria}</td>
                      <td className="cell-money">{money(product.precio)}</td>
                      <td>
                        <span className={`badge-pill ${stockClass}`}>{product.stock}</span>
                      </td>
                      <td>{product.min}</td>
                      <td>
                        <div className="row-actions">
                          <button className="icon-btn small" onClick={() => openModal(product)} title="Editar">
                            <IconEdit size={15} />
                          </button>
                          <button className="icon-btn small danger" onClick={() => remove(product)} title="Eliminar">
                            <IconTrash size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modal.open && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setModal({ open: false, product: null })}>
          <form className="modal" onSubmit={onSubmit}>
            <div className="modal-head">
              <div>
                <h2>{modal.product ? 'Editar producto' : 'Nuevo producto'}</h2>
                <p>{modal.product ? `SKU ${modal.product.sku}` : 'Completa los datos del producto.'}</p>
              </div>
              <button type="button" className="icon-btn small" onClick={() => setModal({ open: false, product: null })} aria-label="Cerrar">
                <IconX size={16} />
              </button>
            </div>

            <div className="form-grid">
              <label className="field">
                <span>Nombre</span>
                <input name="nombre" value={form.nombre} onChange={onChange} required placeholder="Ej. Laptop ASUS VivoBook 15" />
              </label>
              <label className="field">
                <span>SKU / Código</span>
                <input name="sku" value={form.sku} onChange={onChange} required placeholder="NV-008" />
              </label>
              <label className="field">
                <span>Categoría</span>
                <input name="categoria" list="categories" value={form.categoria} onChange={onChange} required placeholder="Electrónica" />
                <datalist id="categories">
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category} />
                  ))}
                </datalist>
              </label>
              <label className="field">
                <span>Precio (Bs.)</span>
                <input name="precio" type="number" min="0" step="0.01" value={form.precio} onChange={onChange} required placeholder="0.00" />
              </label>
              <label className="field">
                <span>Stock actual</span>
                <input name="stock" type="number" min="0" step="1" value={form.stock} onChange={onChange} required placeholder="0" />
              </label>
              <label className="field">
                <span>Stock mínimo</span>
                <input name="min" type="number" min="0" step="1" value={form.min} onChange={onChange} required placeholder="5" />
              </label>
            </div>

            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setModal({ open: false, product: null })}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}