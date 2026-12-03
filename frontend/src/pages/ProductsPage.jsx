import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useInventory } from '../context/InventoryContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import KpiCard from '../components/KpiCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Icon from '../components/Icon.jsx';
import ProductFormModal from '../components/ProductFormModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import PageLoader from '../components/PageLoader.jsx';
import { CATEGORIES, categoryColors, formatCurrency, getInitials } from '../utils/format.js';

const PER_PAGE = 8;

export default function ProductsPage() {
  const { products, sales, loading, addProduct, updateProduct, deleteProduct } = useInventory();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(urlQuery);
  const [category, setCategory] = useState('todas');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    setPage(1);
  }, [query, category]);

  const filtered = useMemo(
    () =>
      products.filter((product) => {
        const matchesCategory = category === 'todas' || product.categoria === category;
        const term = query.trim().toLowerCase();
        const matchesQuery =
          !term ||
          product.nombre.toLowerCase().includes(term) ||
          product.sku.toLowerCase().includes(term);
        return matchesCategory && matchesQuery;
      }),
    [products, query, category]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  const inventoryValue = products.reduce((sum, product) => sum + product.precio * product.stock, 0);
  const lowCount = products.filter((product) => product.stock <= product.min).length;
  const todaySales = sales.filter((sale) => sale.esHoy && sale.estado === 'Pagada');
  const todayTotal = todaySales.reduce((sum, sale) => sum + sale.total, 0);

  const handleSearch = (event) => {
    const value = event.target.value;
    setQuery(value);
    const next = new URLSearchParams(searchParams);
    if (value) next.set('q', value);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const handleNew = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const handleEdit = (product) => {
    setEditing(product);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
  };

  const handleSubmit = async (data) => {
    try {
      if (editing) {
        await updateProduct(editing.id, data);
        showToast('Producto actualizado correctamente');
      } else {
        await addProduct(data);
        showToast(`"${data.nombre}" agregado al catálogo`);
      }
      closeModal();
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteProduct(toDelete.id);
      showToast(`"${toDelete.nombre}" eliminado del catálogo`, 'error');
      setToDelete(null);
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  if (loading) return <PageLoader />;

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Productos</h2>
          <p>Administra tu catálogo, precios y existencias en tiempo real.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleNew}>
          <Icon name="plus" />
          <span>Nuevo Producto</span>
        </button>
      </div>

      <div className="kpi-grid">
        <KpiCard
          icon="box"
          tone="blue"
          label="Total productos"
          value={products.length}
          trend="2 nuevos este mes"
        />
        <KpiCard
          icon="dollar"
          tone="green"
          label="Valor de inventario"
          value={formatCurrency(inventoryValue)}
          trend="4.2% vs. mes anterior"
        />
        <KpiCard
          icon="alert"
          tone="red"
          label="Stock bajo"
          value={lowCount}
          trend="Requiere reposición"
          trendTone="down"
        />
        <KpiCard
          icon="cart"
          tone="violet"
          label="Ventas de hoy"
          value={formatCurrency(todayTotal)}
          trend={`${todaySales.length} transacciones`}
        />
      </div>

      <div className="card">
        <div className="card-head">
          <div className="card-head-text">
            <h3>Catálogo de productos</h3>
            <p>Usa los botones para editar o eliminar un producto.</p>
          </div>
          <div className="table-tools">
            <label className="search-box">
              <Icon name="search" size={15} />
              <input
                type="text"
                placeholder="Buscar por nombre o SKU..."
                value={query}
                onChange={handleSearch}
              />
            </label>
            <div className="select-wrap">
              <select className="select" value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="todas">Todas las categorías</option>
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Estado</th>
                <th className="th-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      small
                      icon="search"
                      title="Sin resultados"
                      text="Prueba con otro término o categoría."
                    />
                  </td>
                </tr>
              ) : (
                pageItems.map((product) => {
                  const [background, color] = categoryColors[product.categoria] || ['#EEF2F7', '#334155'];
                  const stockClass =
                    product.stock === 0 ? 'is-zero' : product.stock <= product.min ? 'is-low' : '';

                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="product-cell">
                          <div className="product-avatar" style={{ background, color }}>
                            {getInitials(product.nombre)}
                          </div>
                          <div className="product-meta">
                            <span className="product-name">{product.nombre}</span>
                            <span className="product-sku">{product.sku}</span>
                          </div>
                        </div>
                      </td>
                      <td><span className="cat-chip">{product.categoria}</span></td>
                      <td className="cell-price">{formatCurrency(product.precio)}</td>
                      <td>
                        <span className={`stock-value ${stockClass}`}>
                          {product.stock} <small>u.</small>
                        </span>
                      </td>
                      <td><StatusBadge product={product} /></td>
                      <td className="cell-actions">
                        <button
                          type="button"
                          className="icon-btn sm"
                          title="Editar"
                          onClick={() => handleEdit(product)}
                        >
                          <Icon name="edit" size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn sm danger"
                          title="Eliminar"
                          onClick={() => setToDelete(product)}
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="table-foot">
          <span>
            {filtered.length} producto{filtered.length === 1 ? '' : 's'}
          </span>
          {totalPages > 1 && (
            <div className="pagination">
              <button
                type="button"
                className="page-btn"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                aria-label="Página anterior"
              >
                <Icon name="chevronLeft" size={14} />
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                <button
                  key={number}
                  type="button"
                  className={`page-btn${number === currentPage ? ' active' : ''}`}
                  onClick={() => setPage(number)}
                >
                  {number}
                </button>
              ))}
              <button
                type="button"
                className="page-btn"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
                aria-label="Página siguiente"
              >
                <Icon name="chevronRight" size={14} />
              </button>
            </div>
          )}
        </div>
      </div>

      <ProductFormModal
        open={modalOpen}
        product={editing}
        onClose={closeModal}
        onSubmit={handleSubmit}
      />

      <ConfirmModal
        open={Boolean(toDelete)}
        title="Eliminar producto"
        message={
          toDelete
            ? `¿Seguro que quieres eliminar "${toDelete.nombre}"? Esta acción no se puede deshacer.`
            : ''
        }
        confirmLabel="Eliminar"
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
