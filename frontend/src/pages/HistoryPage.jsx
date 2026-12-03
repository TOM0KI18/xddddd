import { useMemo, useState } from 'react';
import { useInventory } from '../context/InventoryContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Icon from '../components/Icon.jsx';
import EmptyState from '../components/EmptyState.jsx';
import PageLoader from '../components/PageLoader.jsx';
import { formatCurrency } from '../utils/format.js';

const tabs = [
  { key: 'todas', label: 'Todas' },
  { key: 'Pagada', label: 'Pagadas' },
  { key: 'Anulada', label: 'Anuladas' }
];

export default function HistoryPage() {
  const { sales, loading } = useInventory();
  const { showToast } = useToast();
  const [filter, setFilter] = useState('todas');

  const list = useMemo(
    () => sales.filter((sale) => filter === 'todas' || sale.estado === filter),
    [sales, filter]
  );

  const todaySales = sales.filter((sale) => sale.esHoy && sale.estado === 'Pagada');
  const todayTotal = todaySales.reduce((sum, sale) => sum + sale.total, 0);
  const averageTicket = todaySales.length ? todayTotal / todaySales.length : 0;

  const cancelled = sales.filter((sale) => sale.estado === 'Anulada');
  const cancelledTotal = cancelled.reduce((sum, sale) => sum + sale.total, 0);

  const handleExport = () => {
    const rows = [
      ['Venta', 'Fecha', 'Cliente', 'Artículos', 'Método', 'Total', 'Estado'],
      ...sales.map((sale) => [
        sale.id,
        sale.fecha,
        sale.cliente,
        sale.articulos,
        sale.metodo,
        sale.total.toFixed(2),
        sale.estado
      ])
    ];

    const csv = rows.map((row) => row.join(';')).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'historial-ventas.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Reporte CSV descargado');
  };

  if (loading) return <PageLoader />;

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Historial de ventas</h2>
          <p>Consulta y filtra todas las ventas registradas.</p>
        </div>
        <button type="button" className="btn btn-outline" onClick={handleExport}>
          <Icon name="download" />
          <span>Exportar CSV</span>
        </button>
      </div>

      <div className="mini-stats">
        <div className="mini-stat">
          <span>Ventas de hoy</span>
          <strong>{formatCurrency(todayTotal)}</strong>
          <small className="up">{todaySales.length} transacciones</small>
        </div>
        <div className="mini-stat">
          <span>Ticket promedio</span>
          <strong>{formatCurrency(averageTicket)}</strong>
          <small>por venta de hoy</small>
        </div>
        <div className="mini-stat">
          <span>Devoluciones</span>
          <strong>{cancelled.length}</strong>
          <small className="down">{formatCurrency(cancelledTotal)} anulados</small>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div className="card-head-text">
            <h3>Ventas registradas</h3>
            <p>Últimas operaciones de la tienda.</p>
          </div>
          <div className="tabs">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`tab${filter === tab.key ? ' active' : ''}`}
                onClick={() => setFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Venta</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Artículos</th>
                <th>Método</th>
                <th>Total</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState small icon="clock" title="Sin ventas" text="No hay registros con este estado." />
                  </td>
                </tr>
              ) : (
                list.map((sale) => (
                  <tr key={sale.id}>
                    <td><span className="sale-id">{sale.id}</span></td>
                    <td>{sale.fecha}</td>
                    <td>{sale.cliente}</td>
                    <td>{sale.articulos}</td>
                    <td><span className="method-chip">{sale.metodo}</span></td>
                    <td className="cell-price">{formatCurrency(sale.total)}</td>
                    <td>
                      <span className={`badge ${sale.estado === 'Pagada' ? 'badge-success' : 'badge-danger'}`}>
                        {sale.estado}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="table-foot">
          <span>
            {list.length} registro{list.length === 1 ? '' : 's'}
          </span>
          <span className="foot-note">Datos de demostración</span>
        </div>
      </div>
    </>
  );
}
