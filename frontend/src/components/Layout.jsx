import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { initials, longDate } from '../utils/format';
import {
  IconAlert,
  IconBell,
  IconBox,
  IconCart,
  IconClock,
  IconInfo,
  IconLogout,
  IconSearch
} from './Icons';

const TITLES = {
  '/ventas': 'Registrar venta',
  '/productos': 'Productos',
  '/historial': 'Historial',
  '/stock-bajo': 'Stock bajo',
  '/usuarios': 'Usuarios'
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [lowStockCount, setLowStockCount] = useState(0);
  const [search, setSearch] = useState('');

  const title = TITLES[location.pathname] || 'Registrar venta';
  const isAdmin = user?.role === 'admin'; // Verificamos si es admin

  async function refreshBadge() {
    try {
      const data = await api.products(); 
      const list = Array.isArray(data) ? data : [];
      const lowCount = list.filter(p => Number(p.stock) <= Number(p.stock_minimo)).length;
      setLowStockCount(lowCount);
    } catch {
      // Ignorar error del badge
    }
  }

  useEffect(() => {
    refreshBadge();
  }, [location.pathname]);

  useEffect(() => {
    const handler = () => refreshBadge();
    window.addEventListener('novastock:data-changed', handler);
    return () => window.removeEventListener('novastock:data-changed', handler);
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        document.getElementById('topbar-search')?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function submitSearch(event) {
    event.preventDefault();
    const term = search.trim();
    navigate(term ? `/ventas?q=${encodeURIComponent(term)}` : '/ventas');
  }

  function handleLogout() {
    logout();
    navigate('/login', { replace: true, state: { notice: 'Sesión cerrada correctamente' } });
  }

  // MENÚ DINÁMICO: Ocultamos Productos y Usuarios si no es Admin
  const navItems = [
    ...(isAdmin ? [{ to: '/productos', label: 'Productos', icon: IconBox }] : []),
    { to: '/ventas', label: 'Ventas', icon: IconCart },
    { to: '/historial', label: 'Historial', icon: IconClock },
    { to: '/stock-bajo', label: 'Stock Bajo', icon: IconAlert },
    ...(isAdmin ? [{ to: '/usuarios', label: 'Usuarios', icon: IconInfo }] : []), 
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">N</div>
          <div>
            <div className="brand-name">NovaStock</div>
            <div className="brand-sub">Gestión de inventario</div>
          </div>
        </div>

        <div className="nav-label">GENERAL</div>
        <nav className="nav">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <Icon size={18} />
              <span>{label}</span>
              {to === '/stock-bajo' && lowStockCount > 0 && <span className="nav-badge">{lowStockCount}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="nav-label">ATAJOS</div>
        <div className="tip-card">
          <div className="tip-icon"><IconInfo size={16} /></div>
          <strong>Consejo</strong>
          <p>Usa el buscador superior (Ctrl + K) para encontrar productos al instante.</p>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="avatar">{initials(user?.name)}</div>
            <div className="user-meta">
              <strong>{user?.name}</strong>
              <span>{user?.role}</span>
            </div>
          </div>
          <button className="sidebar-logout" onClick={handleLogout}>
            <IconLogout size={16} />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar-title">
            <div className="crumb">
              NovaStock <span className="crumb-sep">/</span> {title}
            </div>
            <h1>{title}</h1>
          </div>

          <form className="topbar-search" onSubmit={submitSearch}>
            <IconSearch size={16} />
            <input
              id="topbar-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar producto..."
              aria-label="Buscar producto"
            />
            <kbd>Ctrl K</kbd>
          </form>

          <div className="topbar-actions">
            <button type="button" className="icon-btn" title="Notificaciones">
              <IconBell size={18} />
              <span className="bell-dot" />
            </button>
            <div className="topbar-user">
              <div className="avatar avatar-sm">{initials(user?.name)}</div>
              <div className="user-meta">
                <strong>{user?.name}</strong>
                <span>{user?.role}</span>
              </div>
            </div>
            <button className="btn btn-outline logout-btn" onClick={handleLogout}>
              <IconLogout size={16} />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </header>

        <main className="content">
          <Outlet context={{ lowStockCount, refreshBadge, today: longDate(new Date()) }} />
        </main>
      </div>
    </div>
  );
}