import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus } from 'lucide-react';
import { userService } from '../services/userService';
import UserForm from './UserForm';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    
    const user = userService.validateLogin(email, senha);
    if (user) {
      sessionStorage.setItem('auth_id', user.id);
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/usuario/curriculos');
      }
    } else {
      setError('Credenciais inválidas. Tente novamente.');
    }
  };

  return (
    <div className="auth-container">
      <div className="glass-panel login-card">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Gerador de Currículos</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Acesse sua conta para criar e exportar seu CV</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">E-mail</label>
            <input 
              type="email" 
              className="form-input" 
              placeholder="admin@admin.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>
          <div className="form-group">
            <label className="form-label">Senha</label>
            <input 
              type="password" 
              className="form-input" 
              placeholder="••••••••"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required 
            />
          </div>
          
          {error && <span className="error-message" style={{ marginBottom: '1rem', display: 'block' }}>{error}</span>}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary">
              <LogIn size={20} />
              Entrar no Painel
            </button>
            
            <div style={{ textAlign: 'center', margin: '0.5rem 0' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>ou</span>
            </div>
            
            <button 
              type="button" 
              className="btn" 
              style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--border)' }} 
              onClick={() => setIsRegisterOpen(true)}
            >
              <UserPlus size={20} />
              Cadastre-se Gratuitamente
            </button>
          </div>
        </form>
      </div>

      {isRegisterOpen && (
        <UserForm 
          user={null}
          onClose={() => setIsRegisterOpen(false)} 
        />
      )}
    </div>
  );
}
