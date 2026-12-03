import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from '../components/Icon.jsx';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  // Dejamos los campos con los valores por defecto
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('demo1234');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) return <Navigate to="/productos" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      // Aquí llamamos a la función login pasándole el usuario
      await login(username, password);
      navigate('/productos', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-brand">
        <div className="brand-lockup">
          <div className="brand-mark">N</div>
          <div>
            <div className="brand-name">NovaStock</div>
            <div className="brand-tag">Gestión de inventario</div>
          </div>
        </div>

        <div className="login-hero">
          <span className="hero-kicker"></span>
          <h1>
            Tu inventario,
            <br />
            bajo control.
          </h1>
          <p>
            Controla productos, ventas y existencias desde un solo lugar. Diseñado para tiendas que quieren
            vender más y perder menos.
          </p>
          <div className="hero-points">
            <div className="hero-point"><span className="dot" /> Alertas de stock bajo en tiempo real</div>
            <div className="hero-point"><span className="dot" /> Registro de ventas en segundos</div>
            <div className="hero-point"><span className="dot" /> Reportes claros para decidir mejor</div>
          </div>
        </div>

        <div className="login-brand-foot">© 2026 NovaStock</div>
      </div>

      <div className="login-panel">
        <div className="login-card">
          <div className="login-mobile-brand">
            <div className="brand-mark">N</div>
            <div className="brand-name">NovaStock</div>
          </div>

          <span className="eyebrow">Bienvenido</span>
          <h2>Inicia sesión</h2>
          <p className="login-sub">Ingresa con tu cuenta para administrar tu tienda.</p>

          {error && (
            <div className="form-error" role="alert">
              <Icon name="alert" size={15} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="on">
            <div className="field">
              <label htmlFor="loginUser">Usuario</label>
              <div className="input-wrap">
                <span className="input-icon"><Icon name="user" size={18} /></span>
                <input
                  id="loginUser"
                  type="text"
                  placeholder="admin"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="loginPass">Contraseña</label>
              <div className="input-wrap">
                <span className="input-icon"><Icon name="lock" size={18} /></span>
                <input
                  id="loginPass"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
                </button>
              </div>
            </div>

            <div className="login-row">
              <label className="checkbox">
                <input type="checkbox" defaultChecked />
              </label>
            </div>

            <button
              type="submit"
              className={`btn btn-primary btn-lg btn-block${loading ? 'is-loading' : ''}`}
              disabled={loading}
            >
              <span className="btn-label">{loading ? 'Ingresando...' : 'Ingresar'}</span>
              <span className="spinner" />
            </button>
          </form>

          <p className="demo-hint">
            Cuenta demo: <strong>admin</strong> · <strong>demo1234</strong>
          </p>
        </div>
        <p className="login-legal">
          Al continuar aceptas los Términos de servicio y la Política de privacidad.
        </p>
      </div>
    </div>
  );
}