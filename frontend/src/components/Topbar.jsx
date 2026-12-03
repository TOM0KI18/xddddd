import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from './Icon.jsx';

const titles = {
  '/productos': 'Productos',
  '/ventas': 'Registrar venta',
  '/historial': 'Historial de ventas',
  '/stock': 'Alertas de stock'
};

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(urlQuery);
  const inputRef = useRef(null);

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const title = titles[location.pathname] || 'Productos';

  const handleSearch = (event) => {
    const value = event.target.value;
    setQuery(value);
    navigate(value ? `/productos?q=${encodeURIComponent(value)}` : '/productos', { replace: true });
  };

  return (
    <header className="topbar">
      <button type="button" className="icon-btn menu-toggle" onClick={onMenuClick} aria-label="Abrir menú">
        <Icon name="menu" />
      </button>

      <div className="topbar-heading">
        <span className="topbar-eyebrow">NovaStock / {title}</span>
        <h1>{title}</h1>
      </div>

      <div className="topbar-actions">
        <label className="global-search">
          <Icon name="search" size={16} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Buscar producto..."
            value={query}
            onChange={handleSearch}
          />
          <kbd>Ctrl K</kbd>
        </label>

        <button type="button" className="icon-btn bell-btn" aria-label="Notificaciones">
          <Icon name="bell" />
          <span className="bell-dot" />
        </button>

        <div className="user-chip">
          <div className="avatar">{user?.initials || 'U'}</div>
          <div className="user-chip-info">
            <strong>{user?.name || 'Usuario'}</strong>
            <span>{user?.role || 'Ventas'}</span>
          </div>
        </div>

        <button type="button" className="btn btn-outline topbar-logout" onClick={logout} title="Cerrar Sesión">
          <Icon name="logout" size={15} />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </header>
  );
}
