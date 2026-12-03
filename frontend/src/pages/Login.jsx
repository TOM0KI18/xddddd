import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { IconEye, IconEyeOff, IconLock, IconUser } from '../components/Icons';

const POINTS = [
  'Alertas de stock bajo en tiempo real',
  'Registro de ventas en segundos',
  'Reportes claros para decidir mejor'
];

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ username: 'admin', password: 'demo1234' });
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const noticeShown = useRef(false);

  useEffect(() => {
    if (noticeShown.current) return;
    if (location.state?.notice) {
      noticeShown.current = true;
      toast(location.state.notice);
      navigate(location.pathname, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setError('');
    if (!form.username.trim() || !form.password) {
      setError('Ingresa tu usuario y contraseña.');
      return;
    }

    setBusy(true);
    try {
      const user = await login(form.username, form.password);
      toast(`Bienvenido de nuevo, ${user.name}`);
      navigate('/ventas', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login">
      <section className="login-brand">
        <div className="brand">
          <div className="brand-logo">N</div>
          <div>
            <div className="brand-name">NovaStock</div>
            <div className="brand-sub">Gestión de inventario</div>
          </div>
        </div>

        <div className="brand-copy">
          <h1>
            Tu inventario,
            <br />
            bajo control.
          </h1>
          <p className="lede">
            Controla productos, ventas y existencias desde un solo lugar. Diseñado para tiendas que quieren vender más y
            perder menos.
          </p>

          <ul className="brand-points">
            {POINTS.map((point) => (
              <li key={point}>
                <span className="dot" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="brand-foot">© 2026 NovaStock</div>
      </section>

      <section className="login-panel">
        <form className="login-card" onSubmit={onSubmit}>
          <span className="badge">BIENVENIDO</span>
          <h2>Inicia sesión</h2>
          <p className="subtitle">Ingresa con tu cuenta para administrar tu tienda.</p>

          {error && <div className="form-error">{error}</div>}

          <label className="field">
            <span>Usuario</span>
            <div className="input-wrap">
              <IconUser className="input-icon" size={18} />
              <input
                name="username"
                value={form.username}
                onChange={onChange}
                placeholder="Tu usuario"
                autoComplete="username"
              />
            </div>
          </label>

          <label className="field">
            <span>Contraseña</span>
            <div className="input-wrap">
              <IconLock className="input-icon" size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={onChange}
                placeholder="••••••••"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="toggle-pass"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}
              </button>
            </div>
          </label>

          <div className="form-row">
          </div>

          <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
            {busy ? 'Ingresando...' : 'Ingresar'}
          </button>

          <div className="demo-hint">Cuenta demo: admin · demo1234</div>

          <p className="legal">
            Al continuar aceptas los Términos de servicio y la Política de privacidad.
          </p>
        </form>
      </section>
    </div>
  );
}
