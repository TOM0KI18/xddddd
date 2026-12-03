import { useState, useEffect } from 'react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { IconEdit, IconCheck, IconX } from '../components/Icons'; 

export default function Usuarios() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ username: '', password: '', role: 'empleado' });
  const [editing, setEditing] = useState(null);

  const loadUsers = () => {
    api.get('/auth/users')
      .then(data => setUsers(data))
      .catch(err => toast(err.message, 'error'));
  };

  useEffect(() => { loadUsers(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/auth/users/${editing.id}`, form);
        toast('Usuario actualizado correctamente');
      } else {
        await api.post('/auth/users', form);
        toast('Usuario creado correctamente');
      }
      setForm({ username: '', password: '', role: 'empleado' });
      setEditing(null);
      loadUsers();
    } catch (error) {
      toast(error.message, 'error');
    }
  };

  const toggleStatus = async (user) => {
    if (!window.confirm(`¿Estás seguro de cambiar el estado de ${user.nombre_usuario}?`)) return;
    try {
      await api.patch(`/auth/users/${user.id}/toggle`, {});
      toast(`Usuario ${user.activo ? 'desactivado' : 'activado'}`);
      loadUsers();
    } catch (error) {
      toast(error.message, 'error');
    }
  };

  const handleEditClick = (user) => {
    setEditing(user);
    setForm({ username: user.nombre_usuario, password: '', role: user.rol });
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Gestión de Usuarios</h1>
          <p>Crea cuentas, edita roles o desactiva trabajadores.</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '2rem', padding: '1.5rem' }}>
        <h2>{editing ? 'Editar Usuario' : 'Crear Nuevo Usuario'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
          
          <label className="field">
            <span>Nombre de Usuario</span>
            <input 
            placeholder="Ej. juanp" 
            value={form.username} 
            onChange={e => setForm({...form, username: e.target.value})} 
            required 
            // Se eliminó el disabled={editing !== null}
            />
          </label>
          
          <label className="field">
            <span>Contraseña</span>
            <input type="password" placeholder={editing ? "Dejar en blanco para no cambiar" : "••••••••"} value={form.password} onChange={e => setForm({...form, password: e.target.value})} required={!editing} />
          </label>
          
          <label className="field">
            <span>Rol</span>
            <select value={form.role} onChange={e => setForm({...form, role: e.target.value})} style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}>
              <option value="empleado">Empleado (Ventas e Historial)</option>
              <option value="admin">Administrador (Acceso Total)</option>
            </select>
          </label>
          
          <div style={{ gridColumn: '1 / -1', marginTop: '1rem', display: 'flex', gap: '1rem' }}>
            <button type="submit" className="btn btn-primary">
              {editing ? 'Guardar Cambios' : 'Crear Usuario'}
            </button>
            {editing && (
              <button type="button" className="btn btn-outline" onClick={() => { setEditing(null); setForm({ username: '', password: '', role: 'empleado' }); }}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      <section className="card">
        <div className="table-head">
          <h2>Usuarios Registrados</h2>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Usuario</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.nombre_usuario}</td>
                  <td><span className={`badge-pill ${u.rol === 'admin' ? 'badge-ok' : 'badge-warn'}`}>{u.rol}</span></td>
                  <td>
                    <span className={`badge-pill ${u.activo ? 'badge-ok' : 'badge-danger'}`}>
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="icon-btn small" onClick={() => handleEditClick(u)} title="Editar">
                        <IconEdit size={15} />
                      </button>
                      <button className={`icon-btn small ${u.activo ? 'danger' : ''}`} onClick={() => toggleStatus(u)} title={u.activo ? 'Desactivar' : 'Activar'}>
                        {u.activo ? <IconX size={15} /> : <IconCheck size={15} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}