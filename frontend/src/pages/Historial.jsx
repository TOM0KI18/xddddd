import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { IconReceipt, IconTrendingDown } from '../components/Icons';
import { money, shortDate } from '../utils/format';

export default function Historial() {
  const toast = useToast();
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/sales')
      .then((data) => setSales(Array.isArray(data) ? data : []))
      .catch((error) => toast(error.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const totalSold = sales.reduce((sum, sale) => sum + Number(sale.total || 0), 0);
  const averageTicket = sales.length ? totalSold / sales.length : 0;
  const totalItems = sales.reduce((sum, sale) => {
    return sum + (sale.detalles ? sale.detalles.reduce((acc, item) => acc + item.cantidad, 0) : 0);
  }, 0);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Historial de ventas</h1>
          <p>Revisa las ventas registradas y sus totales.</p>
        </div>
      </div>

      <div className="stats">
        <div className="stat"><span>Total vendido</span><strong>{money(totalSold)}</strong></div>
        <div className="stat"><span>Ventas registradas</span><strong>{sales.length}</strong></div>
        <div className="stat"><span>Ticket promedio</span><strong>{money(averageTicket)}</strong></div>
      </div>

      <section className="card">
        <div className="table-head">
          <h2>Ventas</h2>
          <span className="muted">{totalItems} productos vendidos</span>
        </div>

        {loading ? (
          <div className="inline-loading">Cargando historial...</div>
        ) : sales.length === 0 ? (
          <div className="empty-state">
            <div className="cart-empty-icon"><IconReceipt size={24} /></div>
            <strong>Aún no hay ventas registradas</strong>
          </div>
        ) : (
          <div className="sale-list">
            {sales.map((sale) => (
              <div className="sale-row" key={sale.id}>
                <div className="sale-icon"><IconReceipt size={18} /></div>
                <div className="sale-info">
                  <div className="sale-title">
                    <strong>Venta #{sale.id}</strong>
                    <span>{shortDate(sale.fecha)}</span>
                  </div>
                  <p>
                    {sale.detalles?.map((item) => `${item.cantidad} x ${item.Producto?.nombre || 'Producto'}`).join(' · ')}
                  </p>
                  <span className="sale-seller">Atendido por: {sale.Usuario?.nombre_usuario || 'Admin'}</span>
                </div>
                <div className="sale-totals">
                  <strong>{money(sale.total)}</strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="info-strip">
        <IconTrendingDown size={16} />
        El historial muestra las ventas completadas.
      </div>
    </>
  );
}