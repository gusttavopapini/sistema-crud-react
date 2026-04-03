import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Login from './pages/Login';
import Admin from './pages/Admin';
import PerfilUsuario from './pages/PerfilUsuario';
import GerenciadorCurriculos from './pages/GerenciadorCurriculos';
import ConstrutorCurriculo from './pages/ConstrutorCurriculo';
import SuporteAdmin from './pages/SuporteAdmin';
import { ChatSuporteFlutuante } from './components/ChatSuporteFlutuante';
import NavBar from './components/NavBar';

// Protege rotas que exigem login
const ProtectedRoute = ({ children }) => {
  const isAuth = sessionStorage.getItem('auth_id');
  if (!isAuth) return <Navigate to="/login" replace />;
  return children;
};

// Layout com NavBar fixa + espaçamento de 60px (altura do header) antes do conteúdo
const AppLayout = ({ children }) => (
  <div>
    <NavBar />
    <div style={{ paddingTop: '60px', minHeight: '100vh' }}>
      {children}
    </div>
  </div>
);

// Layout do usuário comum com chat flutuante
const UserLayout = () => (
  <AppLayout>
    <Outlet />
    <ChatSuporteFlutuante />
  </AppLayout>
);

// Layout do admin (sem chat flutuante)
const AdminLayout = ({ children }) => (
  <AppLayout>
    {children}
  </AppLayout>
);

function App() {
  return (
    <Router>
      <Routes>
        {/* Tela pública do Gerador (com NavBar, sem proteção) */}
        <Route path="/" element={
          <AppLayout>
            <ConstrutorCurriculo />
          </AppLayout>
        } />

        {/* Tela de Login - sem NavBar */}
        <Route path="/login" element={<Login />} />

        {/* Rotas de Usuário Normal */}
        <Route path="/usuario/*" element={<ProtectedRoute><UserLayout /></ProtectedRoute>}>
          <Route path="perfil" element={<PerfilUsuario />} />
          <Route path="curriculos" element={<GerenciadorCurriculos />} />
          <Route path="curriculo/:id" element={<ConstrutorCurriculo />} />
          <Route path="" element={<Navigate to="/usuario/curriculos" replace />} />
        </Route>

        {/* Rotas do Admin */}
        <Route path="/admin" element={
          <ProtectedRoute>
            <AdminLayout><Admin /></AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/suporte" element={
          <ProtectedRoute>
            <AdminLayout><SuporteAdmin /></AdminLayout>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
