import React, { useState, useEffect } from 'react';
import { userService } from '../services/userService';

export default function PerfilUsuario() {
  const authId = sessionStorage.getItem('auth_id');
  const [userData, setUserData] = useState(null);
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    if (authId) {
      const u = userService.getUserById(authId);
      if (u) setUserData(u);
    }
  }, [authId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Lida com endereço aninhado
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

  const handleSalvar = (e) => {
    e.preventDefault();
    if (userService.updateUser(authId, userData)) {
      setMensagem('Perfil atualizado com sucesso!');
      setTimeout(() => setMensagem(''), 3000);
    }
  };

  if (!userData) return <div>Carregando...</div>;

  return (
    <div style={{ maxWidth: '600px', margin: '40px auto', padding: '20px', background: 'white', borderRadius: '8px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
      <h2 style={{ color: '#333' }}>Meu Perfil</h2>
      {mensagem && <div style={{ padding: '10px', backgroundColor: '#d4edda', color: '#155724', borderRadius: '5px', marginBottom: '15px' }}>{mensagem}</div>}
      
      <form onSubmit={handleSalvar} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div>
          <label>Nome Completo:</label>
          <input type="text" name="nome" value={userData.nome} onChange={handleChange} required style={inputStyle} />
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <div style={{ flex: 1 }}>
            <label>CPF:</label>
            <input type="text" name="cpf" value={userData.cpf} disabled style={{ ...inputStyle, backgroundColor: '#eee' }} title="CPF não pode ser alterado diretamente" />
          </div>
          <div style={{ flex: 1 }}>
            <label>Idade:</label>
            <input type="number" name="idade" value={userData.idade} onChange={handleChange} required style={inputStyle} />
          </div>
        </div>
        <div>
          <label>Telefone:</label>
          <input type="text" name="telefone" value={userData.telefone} onChange={handleChange} required style={inputStyle} />
        </div>
        
        <h4 style={{ margin: '15px 0 5px 0', borderBottom: '1px solid #ccc', paddingBottom: '5px' }}>Endereço</h4>
        <div>
          <label>Rua:</label>
          <input type="text" name="endereco.rua" value={userData.endereco.rua} onChange={handleChange} required style={inputStyle} />
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
           <div style={{ flex: 1 }}>
             <label>Número:</label>
             <input type="text" name="endereco.numero" value={userData.endereco.numero} onChange={handleChange} required style={inputStyle} />
           </div>
           <div style={{ flex: 1 }}>
             <label>CEP:</label>
             <input type="text" name="endereco.cep" value={userData.endereco.cep} onChange={handleChange} required style={inputStyle} />
           </div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
           <div style={{ flex: 1 }}>
             <label>Cidade:</label>
             <input type="text" name="endereco.cidade" value={userData.endereco.cidade} onChange={handleChange} required style={inputStyle} />
           </div>
           <div style={{ flex: 1 }}>
             <label>Estado:</label>
             <input type="text" name="endereco.estado" value={userData.endereco.estado} onChange={handleChange} required style={inputStyle} />
           </div>
        </div>

        <button type="submit" style={{ padding: '10px', backgroundColor: '#007BFF', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '16px', marginTop: '10px' }}>
          Salvar Alterações
        </button>
      </form>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  padding: '8px',
  marginTop: '5px',
  border: '1px solid #ccc',
  borderRadius: '4px',
  boxSizing: 'border-box'
};
