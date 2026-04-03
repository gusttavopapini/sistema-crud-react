import React, { useState } from 'react';
import { LogIn, UserPlus, X } from 'lucide-react';
import { userService } from '../services/userService';
import UserForm from '../pages/UserForm';

export default function LoginModal({ onClose, onSuccess }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    
    const user = userService.validateLogin(email, senha);
    if (user) {
      sessionStorage.setItem('auth_id', user.id);
      onSuccess(user);
    } else {
      setError('Credenciais inválidas. Tente novamente.');
    }
  };

  return (
    <div className="modal-overlay">
      {isRegisterOpen ? (
        <UserForm 
          user={null}
          onClose={() => setIsRegisterOpen(false)} 
        />
      ) : (
        <div className="glass-panel login-card" style={{ position: 'relative' }}>
          <button onClick={onClose} className="modal-close">
            <X size={24} />
          </button>
          
          <h2 className="text-gradient" style={{ textAlign: 'center', marginBottom: '10px' }}>Acesse sua Conta</h2>
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '20px' }}>Você precisa estar logado para baixar o PDF do seu currículo e salvá-lo em nossa base.</p>
          
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">E-mail</label>
              <input 
                type="email" 
                className="form-input"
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
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required 
              />
            </div>
            
            {error && <span className="error-message">{error}</span>}

            <button type="submit" className="btn btn-primary">
              <LogIn size={20} /> Entrar
            </button>
            
            <div style={{ textAlign: 'center', margin: '20px 0', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>ou</div>
            
            <button 
              type="button" 
              className="btn"
              style={{ width: '100%', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--border)' }}
              onClick={() => setIsRegisterOpen(true)}
            >
              <UserPlus size={20} /> Cadastre-se Gratuitamente
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
