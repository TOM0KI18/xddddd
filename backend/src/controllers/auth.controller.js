const { Usuario } = require('../data/models/index');

const login = async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await Usuario.findOne({ where: { nombre_usuario: username } });
    
    // 1. Validar que exista y esté activo
    if (!user) return res.status(401).json({ message: 'Usuario o contraseña incorrectos' });
    if (!user.activo) return res.status(403).json({ message: 'Usuario desactivado. Contacta al administrador.' });

    // 2. Revisar si está bloqueado por intentos fallidos
    if (user.bloqueado_hasta && new Date(user.bloqueado_hasta) > new Date()) {
      const secondsLeft = Math.ceil((new Date(user.bloqueado_hasta) - new Date()) / 1000);
      return res.status(429).json({ message: `Bloqueado. Espera ${secondsLeft} segundos antes de intentar de nuevo.` });
    }

    // 3. Validar contraseña (en un caso real usarías bcrypt aquí)
    if (user.password_hash !== password) {
      user.intentos_fallidos += 1;
      
      if (user.intentos_fallidos >= 3) {
        user.bloqueado_hasta = new Date(Date.now() + 10000); // 10 segundos
        user.intentos_fallidos = 0; // Reseteamos el contador
        await user.save();
        return res.status(429).json({ message: '3 intentos fallidos. Bloqueado por 10 segundos.' });
      }
      
      await user.save();
      return res.status(401).json({ message: `Contraseña incorrecta. Intento ${user.intentos_fallidos} de 3.` });
    }

    // 4. Login exitoso
    user.intentos_fallidos = 0;
    user.bloqueado_hasta = null;
    await user.save();

    return res.json({
      token: 'token-simulado-12345',
      user: { id: user.id, username: user.nombre_usuario, name: user.nombre_usuario, role: user.rol }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error en el servidor' });
  }
};

const createUser = async (req, res) => {
  const { username, password, role } = req.body;
  try {
    const existing = await Usuario.findOne({ where: { nombre_usuario: username } });
    if (existing) return res.status(400).json({ message: 'El nombre de usuario ya existe' });

    const newUser = await Usuario.create({ 
      nombre_usuario: username, 
      password_hash: password, 
      rol: role || 'empleado'
    });
    res.status(201).json({ message: 'Usuario creado', user: { id: newUser.id, username: newUser.nombre_usuario, role: newUser.rol } });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear usuario' });
  }
};

const getUsers = async (req, res) => {
  try {
    // Traemos todos, incluyendo los inactivos, para que el admin los vea
    const users = await Usuario.findAll({ attributes: ['id', 'nombre_usuario', 'rol', 'activo'] });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener usuarios' });
  }
};

const updateUser = async (req, res) => {
  const { id } = req.params;
  // AHORA TAMBIÉN RECIBIMOS EL NUEVO USERNAME
  const { username, role, password } = req.body; 
  
  try {
    const user = await Usuario.findByPk(id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    // Si intentan cambiar el nombre del admin principal, se lo permitimos, 
    // pero evitamos que se quiten el rol de admin a sí mismos.
    if (user.nombre_usuario === 'admin' && role && role !== 'admin') {
       return res.status(400).json({ message: 'No puedes quitarte el rol de administrador a ti mismo' });
    }

    // Actualizamos los campos
    if (username) user.nombre_usuario = username;
    if (role) user.rol = role;
    if (password) user.password_hash = password;

    await user.save();
    res.json({ message: 'Usuario actualizado correctamente', user });
  } catch (error) {
    // Manejar error si el nuevo nombre de usuario ya existe
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ message: 'Ese nombre de usuario ya está en uso' });
    }
    res.status(500).json({ message: 'Error al actualizar' });
  }
};

// NUEVO: Activar / Desactivar usuario (Borrado lógico)
const toggleUserStatus = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await Usuario.findByPk(id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    if (user.nombre_usuario === 'admin') return res.status(400).json({ message: 'No puedes desactivar al administrador principal' });

    user.activo = !user.activo;
    await user.save();
    
    res.json({ message: `Usuario ${user.activo ? 'activado' : 'desactivado'} correctamente`, activo: user.activo });
  } catch (error) {
    res.status(500).json({ message: 'Error al cambiar estado' });
  }
};

const me = async (req, res) => {
  // Devolvemos un usuario simulado para que el frontend no pierda la sesión
  res.json({ 
    user: { id: 1, username: 'admin', name: 'Administrador', role: 'admin' } 
  });
};
const logout = async (req, res) => res.json({ ok: true });

module.exports = { login, me, logout, createUser, getUsers, updateUser, toggleUserStatus };