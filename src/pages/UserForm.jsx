import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { userService } from '../services/userService';

export default function UserForm({ user, onClose }) {
  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    idade: '',
    telefone: '',
    email: '',
    senha: '',
    endereco: {
      rua: '',
      numero: '',
      cidade: '',
      estado: '',
      cep: ''
    }
  });

  useEffect(() => {
    if (user) {
      setFormData({
        ...user,
        idade: user.idade.toString(), // ensure string for input
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('end_')) {
      const endField = name.replace('end_', '');
      setFormData(prev => ({
        ...prev,
        endereco: {
          ...prev.endereco,
          [endField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleCpfChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 11) value = value.slice(0, 11);
    
    // Format CPF: 000.000.000-00
    if (value.length > 9) {
      value = value.replace(/^(\d{3})(\d{3})(\d{3})(\d{2}).*/, '$1.$2.$3-$4');
    } else if (value.length > 6) {
      value = value.replace(/^(\d{3})(\d{3})(\d{3}).*/, '$1.$2.$3');
    } else if (value.length > 3) {
      value = value.replace(/^(\d{3})(\d{3}).*/, '$1.$2');
    }

    setFormData(prev => ({ ...prev, cpf: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Ensure CPF has 14 chars length (incl. masking)
    if (formData.cpf.length !== 14) {
      alert('CPF inválido. Deve conter 11 dígitos.');
      return;
    }

    const payload = {
      ...formData,
      idade: parseInt(formData.idade, 10),
    };

    if (user) {
      userService.updateUser(user.id, payload);
    } else {
      userService.createUser(payload);
    }
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel">
        <button className="modal-close" onClick={onClose}>
          <X size={24} />
        </button>
        
        <h2 className="text-gradient" style={{ marginBottom: '1.5rem' }}>
          {user ? 'Editar Usuário' : 'Novo Usuário'}
        </h2>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group full-width">
            <label className="form-label">Nome Completo</label>
            <input 
              type="text" 
              name="nome"
              className="form-input" 
              value={formData.nome}
              onChange={handleChange}
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">CPF</label>
            <input 
              type="text" 
              name="cpf"
              className="form-input" 
              placeholder="000.000.000-00"
              value={formData.cpf}
              onChange={handleCpfChange}
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Idade</label>
            <input 
              type="number" 
              name="idade"
              className="form-input" 
              min="0"
              value={formData.idade}
              onChange={handleChange}
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Telefone</label>
            <input 
              type="text" 
              name="telefone"
              className="form-input" 
              value={formData.telefone}
              onChange={handleChange}
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">E-mail</label>
            <input 
              type="email" 
              name="email"
              className="form-input" 
              value={formData.email}
              onChange={handleChange}
              required 
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label">Senha {user && '(Deixe em branco para manter)'}</label>
            <input 
              type="password" 
              name="senha"
              className="form-input" 
              value={formData.senha}
              onChange={handleChange}
              required={!user}
            />
          </div>

          <div className="full-width" style={{ marginTop: '1rem', marginBottom: '0.5rem' }}>
            <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>Endereço</h3>
            <hr style={{ borderColor: 'var(--border)', margin: '0.5rem 0' }} />
          </div>

          <div className="form-group full-width">
            <label className="form-label">Rua</label>
            <input 
              type="text" 
              name="end_rua"
              className="form-input" 
              value={formData.endereco.rua}
              onChange={handleChange}
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Número</label>
            <input 
              type="text" 
              name="end_numero"
              className="form-input" 
              value={formData.endereco.numero}
              onChange={handleChange}
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">CEP</label>
            <input 
              type="text" 
              name="end_cep"
              className="form-input" 
              value={formData.endereco.cep}
              onChange={handleChange}
              required 
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Cidade</label>
            <input 
              type="text" 
              name="end_cidade"
              className="form-input" 
              value={formData.endereco.cidade}
              onChange={handleChange}
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Estado (UF)</label>
            <input 
              type="text" 
              name="end_estado"
              className="form-input" 
              placeholder="SP"
              maxLength="2"
              value={formData.endereco.estado}
              onChange={handleChange}
              required 
              style={{ textTransform: 'uppercase' }}
            />
          </div>

          <div className="full-width" style={{ marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary">
              <Save size={20} />
              {user ? 'Salvar Alterações' : 'Cadastrar Usuário'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
