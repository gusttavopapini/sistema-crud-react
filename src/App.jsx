import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Login from './pages/Login';
import Admin from './pages/Admin';
import PerfilUsuario from './pages/PerfilUsuario';
import GerenciadorCurriculos from './pages/GerenciadorCurriculos';
import ConstrutorCurriculo from './pages/ConstrutorCurriculo';
import SuporteAdmin from './pages/SuporteAdmin';
import { ChatSuporteFlutuante } from './components/ChatSuporteFlutuante';

// Mock simple authentication state
const ProtectedRoute = ({ children, requireRole }) => {
  const isAuth = sessionStorage.getItem('auth_id');
  if (!isAuth) return <Navigate to="/login" replace />;
  // Para regras de role mais estritas, teríamos que checar o role no localStorage
  return children;
};

// Layout padrão do usuário que inclui o Chat Flutuante
const UserLayout = () => {
  return (
    <div>
      <div style={{ backgroundColor: '#fff', borderBottom: '1px solid #ddd', padding: '15px 20px', display: 'flex', justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0, color: '#007BFF' }}>Minha Área</h3>
        <nav style={{ display: 'flex', gap: '15px' }}>
          <a href="/usuario/perfil" style={{ textDecoration: 'none', color: '#555' }}>Perfil</a>
          <a href="/usuario/curriculos" style={{ textDecoration: 'none', color: '#555' }}>Currículos</a>
          <a href="/login" onClick={() => sessionStorage.removeItem('auth_id')} style={{ textDecoration: 'none', color: '#dc3545' }}>Sair</a>
        </nav>
      </div>
      <Outlet />
      <ChatSuporteFlutuante />
    </div>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        
        {/* Rotas de Usuário Normal */}
        <Route path="/usuario/*" element={<ProtectedRoute><UserLayout /></ProtectedRoute>}>
          <Route path="perfil" element={<PerfilUsuario />} />
          <Route path="curriculos" element={<GerenciadorCurriculos />} />
          <Route path="curriculo/:id" element={<ConstrutorCurriculo />} />
          <Route path="" element={<Navigate to="/usuario/curriculos" replace />} />
        </Route>
        
        {/* Rotas Administrativas */}
        <Route path="/admin/*" element={<ProtectedRoute requireRole="admin"><Admin /></ProtectedRoute>} />
        <Route path="/admin/suporte" element={<ProtectedRoute requireRole="admin"><SuporteAdmin /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
}

export default App;
