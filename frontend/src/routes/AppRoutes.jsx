import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import Login from '../pages/Login';
import Ventas from '../pages/Ventas';
import Productos from '../pages/Productos';
import Historial from '../pages/Historial';
import StockBajo from '../pages/StockBajo';
import Usuarios from '../pages/Usuarios';
import { useAuth } from '../context/AuthContext';

// Componente para proteger rutas de Admin
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user?.role !== 'admin') return <Navigate to="/ventas" replace />;
  return children;
};

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/ventas" element={<Ventas />} />
          <Route path="/historial" element={<Historial />} />
          <Route path="/stock-bajo" element={<StockBajo />} />
          
          {/* Rutas protegidas */}
          <Route path="/productos" element={<AdminRoute><Productos /></AdminRoute>} />
          <Route path="/usuarios" element={<AdminRoute><Usuarios /></AdminRoute>} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/ventas" replace />} />
    </Routes>
  );
}