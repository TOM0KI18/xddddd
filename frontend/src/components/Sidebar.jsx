import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useInventory } from '../context/InventoryContext.jsx';
import Icon from './Icon.jsx';

const items = [
  { to: '/productos', label: 'Productos', icon: 'box' },
  { to: '/ventas', label: 'Ventas', icon: 'cart' },
  { to: '/historial', label: 'Historial', icon: 'clock' },
  { to: '/stock', label: 'Stock Bajo', icon: 'alert' }
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const { products } = useInventory();
  const lowCount = products.filter((product) => product.stock <= product.min).length;

  return (
    <>
      <aside className={`sidebar${open ? ' open' : ''}`}>
        <div className="sidebar-head">
          <div className="brand-lockup">
            <div className="brand-mark">N</div>
            <div>
              <div className="brand-name">NovaStock</div>
              <div className="brand-tag">Gestión de inventario</div>
            </div>
          </div>
          <button type="button" className="icon-btn sm sidebar-close" onClick={onClose} aria-label="Cerrar menú">
            <Icon name="x" size={15} />
          </button>
        </div>

        <div className="sidebar-body">
          <p className="nav-label">General</p>
          <nav className="nav">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <Icon name={item.icon} size={19} />
                <span>{item.label}</span>
                {item.to === '/stock' && lowCount > 0 && <span className="nav-badge">{lowCount}</span>}
              </NavLink>
            ))}
          </nav>

          <p className="nav-label">Atajos</p>
          <div className="sidebar-tip">
            <div className="tip-icon">?</div>
            <p>
              <strong>Consejo</strong> Usa el buscador superior (Ctrl + K) para encontrar productos al instante.
            </p>
          </div>
        </div>

        <div className="sidebar-foot">
          <div className="user-mini">
            <div className="avatar">{user?.initials || 'U'}</div>
            <div className="user-mini-info">
              <strong>{user?.name || 'Usuario'}</strong>
              <span>{user?.role || 'Ventas'}</span>
            </div>
          </div>
          <button type="button" className="btn btn-logout" onClick={logout}>
            <Icon name="logout" size={16} />
            Cerrar Sesión
          </button>
        </div>
      </aside>

      <button
        type="button"
        className={`sidebar-backdrop${open ? ' visible' : ''}`}
        onClick={onClose}
        aria-label="Cerrar menú"
      />
    </>
  );
}
