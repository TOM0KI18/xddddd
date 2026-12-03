import { useState, useEffect } from 'react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { IconEdit, IconTrash, IconX } from '../components/Icons'; // Asegúrate de tener estos iconos

export default function Usuarios() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ username: '', password: '', name: '', role: 'empleado' });
  const [editing, setEditing] = useState(null); // Guarda el usuario que se está editando

  const loadUsers = () => {
    api.get('/auth/users').then(data => setUsers(data)).catch(err => toast(err.message, 'error'));
  };

  useEffect(() => { loadUsers(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        // Si estamos editando
        await api.put(`/auth/users/${editing.id}`, form);
        toast('Usuario actualizado correctamente');
      } else {
        // Si estamos creando
        await api.post('/auth/users', form);
        toast('Usuario creado correctamente');
      }
      setForm({ username: '', password: '', name: '', role: 'empleado' });
      setEditing(null);
      loadUsers();
    } catch (error) {
      toast(error.message, 'error');
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`¿Estás seguro de eliminar a ${user.name}?`)) return;
    try {
      await api.delete(`/auth/users/${user.id}`);
      toast('Usuario eliminado');
      loadUsers();
    } catch (error) {
      toast(error.message, 'error');
    }
  };

  const handleEditClick = (user) => {
    setEditing(user);
    setForm({ username: user.username, password: '', name: user.name, role: user.role });
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Gestión de Usuarios</h1>
          <p>Crea cuentas, edita roles o elimina trabajadores.</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '2rem', padding: '1.5rem' }}>
        <h2>{editing ? 'Editar Usuario' : 'Crear Nuevo Usuario'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
          
          <label className="field">
            <span>Nombre completo</span>
            <input placeholder="Ej. Juan Pérez" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
          </label>
          
          <label className="field">
            <span>Usuario (para login)</span>
            <input placeholder="Ej. juanp" value={form.username} onChange={e => setForm({...form, username: e.target.value})} required disabled={editing !== null} />
            {editing && <small style={{color: '#666'}}>El nombre de usuario no se puede cambiar</small>}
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
              <button type="button" className="btn btn-outline" onClick={() => { setEditing(null); setForm({ username: '', password: '', name: '', role: 'empleado' }); }}>
                Cancelar Edición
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
              <tr><th>Nombre</th><th>Usuario</th><th>Rol</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.username}</td>
                  <td><span className={`badge-pill ${u.role === 'admin' ? 'badge-ok' : 'badge-warn'}`}>{u.role}</span></td>
                  <td>
                    <div className="row-actions">
                      <button className="icon-btn small" onClick={() => handleEditClick(u)} title="Editar">
                        <IconEdit size={15} />
                      </button>
                      <button className="icon-btn small danger" onClick={() => handleDelete(u)} title="Eliminar">
                        <IconTrash size={15} />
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