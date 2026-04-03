import React, { useState } from 'react';
import { LogIn, UserPlus, X } from 'lucide-react';
import { userService } from '../services/userService';
import UserForm from './UserForm';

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
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 10000 }}>
      {isRegisterOpen ? (
        <UserForm 
          user={null}
          onClose={() => setIsRegisterOpen(false)} 
        />
      ) : (
        <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '8px', width: '90%', maxWidth: '400px', position: 'relative' }}>
          <button onClick={onClose} style={{ position: 'absolute', top: '10px', right: '10px', background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={24} color="#666" />
          </button>
          
          <h2 style={{ textAlign: 'center', marginBottom: '20px', color: '#333' }}>Acesse sua Conta</h2>
          <p style={{ textAlign: 'center', color: '#666', fontSize: '14px', marginBottom: '20px' }}>Você precisa estar logado para baixar o PDF do seu currículo e salvá-lo em nossa base.</p>
          
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>E-mail</label>
              <input 
                type="email" 
                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Senha</label>
              <input 
                type="password" 
                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required 
              />
            </div>
            
            {error && <span style={{ color: 'red', display: 'block', marginBottom: '15px', fontSize: '13px' }}>{error}</span>}

            <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#007BFF', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', fontSize: '16px' }}>
              <LogIn size={20} /> Entrar
            </button>
            
            <div style={{ textAlign: 'center', margin: '15px 0', color: '#666' }}>ou</div>
            
            <button 
              type="button" 
              style={{ width: '100%', padding: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', fontSize: '16px' }}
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
