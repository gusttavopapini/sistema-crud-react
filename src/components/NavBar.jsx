import { useNavigate, useLocation } from 'react-router-dom';
import { FileText, LayoutDashboard, MessageSquare, LogOut, User, PenLine } from 'lucide-react';
import { userService } from '../services/userService';

export default function NavBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const authId = sessionStorage.getItem('auth_id');
  const currentUser = authId ? userService.getUserById(authId) : null;
  const isAdmin = currentUser?.role === 'admin';

  const handleLogout = () => {
    sessionStorage.removeItem('auth_id');
    navigate('/login');
  };

  // Verifica se uma rota está ativa
  const isActive = (path) => {
    // Para o Gerador (/)
    if (path === '/') return location.pathname === '/';
    
    // Para o Dashboard Admin (/admin) - não pode ser ativo se estiver no suporte
    if (path === '/admin') return location.pathname === '/admin';

    if (path === '/usuario/curriculos') {
      return (
        location.pathname === '/usuario/curriculos' ||
        location.pathname.startsWith('/usuario/curriculo/')
      );
    }
    
    // Padrão: exato ou sub-rota
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const isProfileActive = !isAdmin && location.pathname === '/usuario/perfil';

  // Estilo base de link da nav
  const navLinkStyle = (active) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontWeight: 500,
    cursor: 'pointer',
    border: 'none',
    background: active ? 'rgba(79, 70, 229, 0.22)' : 'transparent',
    color: active ? '#818CF8' : 'var(--text-secondary)',
    borderBottom: active ? '2px solid #818CF8' : '2px solid transparent',
    transition: 'all 0.18s ease',
    whiteSpace: 'nowrap',
  });

  const adminLinks = [
    { path: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
    { path: '/admin/suporte', label: 'Suporte', icon: <MessageSquare size={16} /> },
  ];

  // Apenas 2 links para usuário: Gerador e Meus Currículos
  const userLinks = currentUser
    ? [
        { path: '/', label: 'Gerador', icon: <PenLine size={16} /> },
        { path: '/usuario/curriculos', label: 'Meus Currículos', icon: <FileText size={16} /> },
      ]
    : [];

  const links = isAdmin ? adminLinks : userLinks;

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 2rem',
        height: '60px',
        backgroundColor: 'rgba(15, 23, 42, 0.92)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
      }}
    >
      {/* LOGO */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
        <FileText size={20} color="#818CF8" />
        <span className="text-gradient" style={{ fontSize: '1rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
          Gerador de Currículos
        </span>
      </div>

      {/* LINKS DE NAVEGAÇÃO CENTRAIS */}
      <nav style={{ display: 'flex', alignItems: 'center', gap: '4px', flex: 1, justifyContent: 'center' }}>
        {links.map((link) => (
          <button
            key={link.path}
            onClick={() => navigate(link.path)}
            style={navLinkStyle(isActive(link.path))}
            onMouseEnter={(e) => {
              if (!isActive(link.path)) {
                e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                e.currentTarget.style.color = 'var(--text-primary)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive(link.path)) {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = 'var(--text-secondary)';
              }
            }}
          >
            {link.icon}
            {link.label}
          </button>
        ))}
      </nav>

      {/* LADO DIREITO: USUÁRIO + SAIR */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        {currentUser ? (
          <>
            {/* NOME CLICÁVEL → PERFIL */}
            {!isAdmin && (
              <button
                onClick={() => navigate('/usuario/perfil')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  fontSize: '0.85rem',
                  background: isProfileActive ? 'rgba(79, 70, 229, 0.22)' : 'transparent',
                  color: isProfileActive ? '#818CF8' : 'var(--text-secondary)',
                  border: isProfileActive ? '1px solid rgba(79,70,229,0.35)' : '1px solid transparent',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  cursor: 'pointer',
                  transition: 'all 0.18s ease',
                  fontWeight: isProfileActive ? 600 : 400,
                }}
                title="Meu Perfil"
                onMouseEnter={(e) => {
                  if (!isProfileActive) {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                    e.currentTarget.style.color = 'var(--text-primary)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isProfileActive) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }
                }}
              >
                <User size={15} />
                {currentUser.nome}
              </button>
            )}

            {/* Badge Admin + Nome Clicável */}
            {isAdmin && (
              <button
                onClick={() => navigate('/usuario/perfil')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  fontSize: '0.85rem',
                  background: location.pathname === '/usuario/perfil' ? 'rgba(79, 70, 229, 0.22)' : 'transparent',
                  color: location.pathname === '/usuario/perfil' ? '#818CF8' : 'var(--text-secondary)',
                  border: location.pathname === '/usuario/perfil' ? '1px solid rgba(79,70,229,0.35)' : '1px solid transparent',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  cursor: 'pointer',
                  transition: 'all 0.18s ease',
                  fontWeight: location.pathname === '/usuario/perfil' ? 600 : 400,
                }}
                onMouseEnter={(e) => {
                  if (location.pathname !== '/usuario/perfil') {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                    e.currentTarget.style.color = 'var(--text-primary)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (location.pathname !== '/usuario/perfil') {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }
                }}
              >
                <User size={15} />
                {currentUser.nome}
                <span style={{ fontSize: '0.7rem', backgroundColor: 'rgba(79,70,229,0.25)', color: '#818CF8', padding: '2px 7px', borderRadius: '99px', border: '1px solid rgba(79,70,229,0.4)', marginLeft: '4px' }}>
                  Admin
                </span>
              </button>
            )}

            {/* BOTÃO SAIR */}
            <button
              onClick={handleLogout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.8rem',
                fontWeight: 500,
                background: 'rgba(239,68,68,0.08)',
                color: 'var(--danger)',
                border: '1px solid rgba(239,68,68,0.25)',
                borderRadius: '8px',
                padding: '6px 12px',
                cursor: 'pointer',
                transition: 'all 0.18s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--danger)';
                e.currentTarget.style.color = 'white';
                e.currentTarget.style.borderColor = 'var(--danger)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(239,68,68,0.08)';
                e.currentTarget.style.color = 'var(--danger)';
                e.currentTarget.style.borderColor = 'rgba(239,68,68,0.25)';
              }}
            >
              <LogOut size={14} /> Sair
            </button>
          </>
        ) : (
          <button
            className="btn btn-primary"
            onClick={() => navigate('/login')}
            style={{ padding: '6px 18px', fontSize: '0.875rem' }}
          >
            Entrar
          </button>
        )}
      </div>
    </header>
  );
}
