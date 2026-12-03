// src/controllers/auth.controller.js
const User = require('../data/models/User');

const loginAttempts = {};

const login = async (req, res) => {
  const { username, password } = req.body;
  const now = Date.now();

  if (loginAttempts[username] && loginAttempts[username].blockedUntil > now) {
    const secondsLeft = Math.ceil((loginAttempts[username].blockedUntil - now) / 1000);
    return res.status(429).json({ message: `Espera ${secondsLeft} segundos antes de intentar de nuevo.` });
  }

  try {
    const user = await User.findOne({ where: { username } });

    if (!user || user.password !== password) {
      if (!loginAttempts[username]) loginAttempts[username] = { attempts: 0, blockedUntil: 0 };
      loginAttempts[username].attempts += 1;

      if (loginAttempts[username].attempts >= 3) {
        loginAttempts[username].blockedUntil = now + 10000;
        loginAttempts[username].attempts = 0;
        return res.status(429).json({ message: '3 intentos fallidos. Bloqueado por 10 segundos.' });
      }
      return res.status(401).json({ message: `Contraseña incorrecta. Intento ${loginAttempts[username].attempts} de 3.` });
    }

    delete loginAttempts[username];
    return res.json({
      token: 'token-simulado-12345',
      user: { id: user.id, username: user.username, name: user.name, role: user.role }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error en el servidor' });
  }
};

const me = async (req, res) => {
  // En un caso real, aquí buscarías al usuario por su token. 
  // Por ahora, el frontend nos enviará el username por header o lo buscaremos.
  // Para simplificar, el frontend guardará los datos del usuario al hacer login.
  res.json({ ok: true });
};

const logout = async (req, res) => {
  res.json({ ok: true, message: 'Sesión cerrada' });
};

// NUEVO: Función para que el admin cree empleados
const createUser = async (req, res) => {
  const { username, password, name, role } = req.body;
  try {
    const existing = await User.findOne({ where: { username } });
    if (existing) return res.status(400).json({ message: 'El usuario ya existe' });

    const newUser = await User.create({ username, password, name, role: role || 'empleado' });
    res.status(201).json({ message: 'Usuario creado', user: { id: newUser.id, username: newUser.username, name: newUser.name, role: newUser.role } });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear usuario' });
  }
};

// NUEVO: Obtener lista de usuarios (solo para el admin)
const getUsers = async (req, res) => {
  try {
    const users = await User.findAll({ attributes: ['id', 'username', 'name', 'role'] });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener usuarios' });
  }
};
// ... (tu código anterior de login, createUser, getUsers)

// NUEVO: Actualizar un usuario
const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, password, role } = req.body;
  
  try {
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    // Actualizamos solo los campos que vengan en la petición
    if (name) user.name = name;
    if (password) user.password = password; // En un caso real, aquí se encriptaría
    if (role) user.role = role;

    await user.save();
    res.json({ message: 'Usuario actualizado', user: { id: user.id, username: user.username, name: user.name, role: user.role } });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar usuario' });
  }
};

// NUEVO: Eliminar un usuario
const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    
    // Evitar que el admin se elimine a sí mismo (opcional pero recomendado)
    if (user.username === 'admin') {
      return res.status(400).json({ message: 'No puedes eliminar al administrador principal' });
    }

    await user.destroy();
    res.json({ message: 'Usuario eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar usuario' });
  }
};

module.exports = { login, me, logout, createUser, getUsers, updateUser, deleteUser };

