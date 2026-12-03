require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
const saleRoutes = require('./routes/sale.routes');
const { sequelize } = require('./data/db');
const { Usuario } = require('./data/models/index');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sales', saleRoutes);

app.use((req, res) => res.status(404).json({ message: 'Ruta no encontrada' }));

const PORT = process.env.PORT || 3000;

// ⚠️ IMPORTANTE: alter: false para no borrar tus datos actuales
sequelize.sync({ alter: false, force: false })
  .then(async () => {
    console.log('✅ Conectado a la BD correctamente.');
    
    // Crear admin por defecto si no existe
    const admin = await Usuario.findOne({ where: { nombre_usuario: 'admin' } });
    if (!admin) {
      await Usuario.create({ 
        nombre_usuario: 'admin', 
        password_hash: 'demo1234', 
        rol: 'admin',
        activo: true
      });
      console.log('👤 Admin creado (admin / demo1234)');
    }

    app.listen(PORT, () => console.log(`🚀 API en http://localhost:${PORT}`));
  })
  .catch(err => console.error('❌ Error BD:', err));