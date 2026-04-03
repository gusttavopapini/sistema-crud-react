import React, { useState, useEffect } from 'react';
import { userService } from '../services/userService';
import { User, MapPin, Phone, Save, CheckCircle } from 'lucide-react';

export default function PerfilUsuario() {
  const authId = sessionStorage.getItem('auth_id');
  const [userData, setUserData] = useState(null);
  const [mensagem, setMensagem] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarCamposSenha, setMostrarCamposSenha] = useState(false);

  useEffect(() => {
    if (authId) {
      const u = userService.getUserById(authId);
      if (u) setUserData(u);
    }
  }, [authId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('endereco.')) {
      const campoEnd = name.split('.')[1];
      setUserData(prev => ({
        ...prev,
        endereco: { ...prev.endereco, [campoEnd]: value }
      }));
    } else {
      setUserData(prev => ({ ...prev, [name]: value }));
    }
  };

  const validarForcaSenha = (senha) => {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{6,})/;
    return regex.test(senha);
  };

  const handleSalvar = (e) => {
    e.preventDefault();

    if (mostrarCamposSenha) {
      if (userData.senha !== confirmarSenha) {
        alert('As senhas não coincidem!');
        return;
      }
      if (!validarForcaSenha(userData.senha)) {
        alert('A senha deve conter pelo menos 6 caracteres, incluindo: Letra Maiúscula, Minúscula, Número e Caractere Especial (@!#...).');
        return;
      }
    }

    if (userService.updateUser(authId, userData)) {
      setMensagem('Perfil atualizado com sucesso!');
      setMostrarCamposSenha(false);
      setConfirmarSenha('');
      setTimeout(() => setMensagem(''), 3000);
    }
  };

  if (!userData) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh', color: 'var(--text-secondary)' }}>
        Carregando...
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2rem' }}>
          <div style={{ padding: '10px', background: 'rgba(79, 70, 229, 0.15)', borderRadius: '12px', color: 'var(--primary)' }}>
            <User size={24} />
          </div>
          <div>
            <h2 style={{ margin: 0, color: 'var(--text-primary)' }}>Meu Perfil</h2>
            <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Gerencie suas informações pessoais</p>
          </div>
        </div>

        {mensagem && (
          <div style={{ 
            padding: '1rem', 
            backgroundColor: 'rgba(16, 185, 129, 0.1)', 
            color: 'var(--success)', 
            borderRadius: '8px', 
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            border: '1px solid rgba(16, 185, 129, 0.2)'
          }}>
            <CheckCircle size={18} />
            {mensagem}
          </div>
        )}

        <form onSubmit={handleSalvar} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="form-grid" style={{ gridTemplateColumns: '2fr 1fr' }}>
            <div className="form-group">
              <label className="form-label">Nome Completo</label>
              <input type="text" name="nome" value={userData.nome} onChange={handleChange} required className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">Idade</label>
              <input type="number" name="idade" value={userData.idade} onChange={handleChange} required className="form-input" />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">E-mail (Login)</label>
              <input type="email" name="email" value={userData.email} onChange={handleChange} required className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">CPF (Não alterável)</label>
              <input type="text" name="cpf" value={userData.cpf} disabled className="form-input" style={{ opacity: 0.6, cursor: 'not-allowed' }} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Telefone</label>
            <input type="text" name="telefone" value={userData.telefone} onChange={handleChange} required className="form-input" />
          </div>

          <div style={{ marginTop: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border)' }}>
              <MapPin size={18} color="var(--text-secondary)" />
              <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)' }}>Endereço</h3>
            </div>
            
            <div className="form-grid" style={{ gridTemplateColumns: '3fr 1fr' }}>
              <div className="form-group">
                <label className="form-label">Rua</label>
                <input type="text" name="endereco.rua" value={userData.endereco.rua} onChange={handleChange} required className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Número</label>
                <input type="text" name="endereco.numero" value={userData.endereco.numero} onChange={handleChange} required className="form-input" />
              </div>
            </div>

            <div className="form-grid" style={{ gridTemplateColumns: '1fr 2fr 1fr' }}>
              <div className="form-group">
                <label className="form-label">CEP</label>
                <input type="text" name="endereco.cep" value={userData.endereco.cep} onChange={handleChange} required className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Cidade</label>
                <input type="text" name="endereco.cidade" value={userData.endereco.cidade} onChange={handleChange} required className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Estado (UF)</label>
                <input type="text" name="endereco.estado" value={userData.endereco.estado} onChange={handleChange} required className="form-input" maxLength={2} />
              </div>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', padding: '1.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--border)' }}>
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem', color: 'var(--text-primary)' }}>Segurança</h3>
            {!mostrarCamposSenha ? (
              <button type="button" className="btn" style={{ width: 'auto', fontSize: '0.875rem', background: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)', border: '1px solid rgba(79, 70, 229, 0.3)', padding: '8px 20px' }} onClick={() => setMostrarCamposSenha(true)}>
                Alterar Senha de Acesso
              </button>
            ) : (
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Nova Senha</label>
                  <input type="password" name="senha" className="form-input" placeholder="Mín. 6 caracteres" value={userData.senha} onChange={handleChange} required />
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>Exige: Aa1@</p>
                </div>
                <div className="form-group">
                  <label className="form-label">Confirmar Nova Senha</label>
                  <input type="password" title="Repita a senha" placeholder="Repita a senha" className="form-input" value={confirmarSenha} onChange={(e) => setConfirmarSenha(e.target.value)} required />
                </div>
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', height: '50px' }}>
            <Save size={18} /> Salvar Alterações
          </button>
        </form>
      </div>
    </div>
  );
}
