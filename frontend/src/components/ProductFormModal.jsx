import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import { CATEGORIES } from '../utils/format.js';

const emptyForm = {
  nombre: '',
  sku: '',
  categoria: 'Electrónica',
  precio: '',
  stock: 10,
  min: 5
};

export default function ProductFormModal({ open, product, onClose, onSubmit }) {
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      product
        ? {
            nombre: product.nombre,
            sku: product.sku,
            categoria: product.categoria,
            precio: String(product.precio),
            stock: product.stock,
            min: product.min
          }
        : emptyForm
    );
  }, [open, product]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({
        nombre: form.nombre.trim(),
        sku: form.sku.trim().toUpperCase(),
        categoria: form.categoria,
        precio: parseFloat(form.precio) || 0,
        stock: parseInt(form.stock, 10) || 0,
        min: parseInt(form.min, 10) || 0
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={product ? 'Editar producto' : 'Nuevo producto'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" form="product-form" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Guardando...' : product ? 'Guardar cambios' : 'Guardar producto'}
          </button>
        </>
      }
    >
      <form id="product-form" className="modal-body" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-field full">
            <label htmlFor="prodNombre">Nombre del producto</label>
            <input
              id="prodNombre"
              name="nombre"
              type="text"
              placeholder="Ej. Laptop ASUS VivoBook 15"
              value={form.nombre}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="prodSku">SKU</label>
            <input
              id="prodSku"
              name="sku"
              type="text"
              placeholder="NV-013"
              value={form.sku}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="prodCategoria">Categoría</label>
            <select
              id="prodCategoria"
              name="categoria"
              value={form.categoria}
              onChange={handleChange}
              required
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="prodPrecio">Precio (Bs.)</label>
            <input
              id="prodPrecio"
              name="precio"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={form.precio}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="prodStock">Stock actual</label>
            <input
              id="prodStock"
              name="stock"
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="prodMin">Stock mínimo</label>
            <input
              id="prodMin"
              name="min"
              type="number"
              min="0"
              step="1"
              value={form.min}
              onChange={handleChange}
              required
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
