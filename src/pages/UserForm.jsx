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

  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarCamposSenha, setMostrarCamposSenha] = useState(!user); 
  const [aceitouTermos, setAceitouTermos] = useState(false);
  const [modalLegal, setModalLegal] = useState(null);

  useEffect(() => {
    if (user) {
      setFormData({
        ...user,
        idade: user.idade?.toString() || '',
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
    
    if (value.length > 9) {
      value = value.replace(/^(\d{3})(\d{3})(\d{3})(\d{2}).*/, '$1.$2.$3-$4');
    } else if (value.length > 6) {
      value = value.replace(/^(\d{3})(\d{3})(\d{3}).*/, '$1.$2.$3');
    } else if (value.length > 3) {
      value = value.replace(/^(\d{3})(\d{3}).*/, '$1.$2');
    }

    setFormData(prev => ({ ...prev, cpf: value }));
  };

  const validarForcaSenha = (senha) => {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{6,})/;
    return regex.test(senha);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (formData.cpf.length !== 14) {
      alert('CPF inválido. Deve conter 11 dígitos.');
      return;
    }

    if (mostrarCamposSenha) {
      if (formData.senha !== confirmarSenha) {
        alert('As senhas não coincidem!');
        return;
      }
      if (!validarForcaSenha(formData.senha)) {
        alert('A senha deve conter pelo menos 6 caracteres, incluindo: Letra Maiúscula, Minúscula, Número e Caractere Especial (@!#...).');
        return;
      }
    }

    if (!user && !aceitouTermos) {
      alert('Você precisa aceitar os Termos de Uso e LGPD para continuar.');
      return;
    }

    const payload = {
      ...formData,
      idade: parseInt(formData.idade, 10) || 0,
      ...( !user ? { 
        aceitouTermos: true, 
        dataAceite: new Date().toISOString() 
      } : {} )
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
            <input type="text" name="nome" className="form-input" value={formData.nome} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label className="form-label">CPF</label>
            <input type="text" name="cpf" className="form-input" placeholder="000.000.000-00" value={formData.cpf} onChange={handleCpfChange} required />
          </div>

          <div className="form-group">
            <label className="form-label">Idade</label>
            <input type="number" name="idade" className="form-input" min="0" value={formData.idade} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label className="form-label">Telefone</label>
            <input type="text" name="telefone" className="form-input" value={formData.telefone} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label className="form-label">E-mail</label>
            <input type="email" name="email" className="form-input" value={formData.email} onChange={handleChange} required />
          </div>

          <div className="form-group full-width">
            <label className="form-label">
              Senha {user && '(Deixe em branco para manter)'}
            </label>
            
            {user && !mostrarCamposSenha ? (
              <button 
                type="button" 
                className="btn" 
                style={{ width: '180px', fontSize: '0.875rem', background: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)', border: '1px solid rgba(79, 70, 229, 0.3)' }}
                onClick={() => setMostrarCamposSenha(true)}
              >
                Alterar Senha
              </button>
            ) : (
              <div className="form-grid">
                <div>
                  <input type="password" name="senha" className="form-input" placeholder="Nova senha" value={formData.senha} onChange={handleChange} required={!user || mostrarCamposSenha} />
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>Mín. 6 chars (Aa1@)</p>
                </div>
                <div>
                  <input type="password" className="form-input" placeholder="Confirme a senha" value={confirmarSenha} onChange={(e) => setConfirmarSenha(e.target.value)} required={!user || mostrarCamposSenha} />
                </div>
              </div>
            )}
          </div>

          <div className="full-width" style={{ marginTop: '1rem', marginBottom: '0.5rem' }}>
            <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>Endereço</h3>
            <hr style={{ borderColor: 'var(--border)', margin: '0.5rem 0' }} />
          </div>

          <div className="form-group full-width">
            <label className="form-label">Rua</label>
            <input type="text" name="end_rua" className="form-input" value={formData.endereco.rua} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label className="form-label">Número</label>
            <input type="text" name="end_numero" className="form-input" value={formData.endereco.numero} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label className="form-label">CEP</label>
            <input type="text" name="end_cep" className="form-input" value={formData.endereco.cep} onChange={handleChange} required />
          </div>
          
          <div className="form-group">
            <label className="form-label">Cidade</label>
            <input type="text" name="end_cidade" className="form-input" value={formData.endereco.cidade} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label className="form-label">Estado (UF)</label>
            <input type="text" name="end_estado" className="form-input" placeholder="SP" maxLength="2" value={formData.endereco.estado} onChange={handleChange} required style={{ textTransform: 'uppercase' }} />
          </div>

          {!user && (
            <div className="full-width" style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input type="checkbox" id="lgpd" checked={aceitouTermos} onChange={(e) => setAceitouTermos(e.target.checked)} style={{ width: '20px', height: '20px', cursor: 'pointer' }} />
              <label htmlFor="lgpd" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                Li e concordo com os <span onClick={(e) => { e.preventDefault(); setModalLegal('termos'); }} style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'underline' }}>Termos de Uso</span> e as políticas de <span onClick={(e) => { e.preventDefault(); setModalLegal('privacidade'); }} style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'underline' }}>Privacidade (LGPD)</span>.
              </label>
            </div>
          )}

          <div className="full-width" style={{ marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary">
              <Save size={20} />
              {user ? 'Salvar Alterações' : 'Cadastrar Usuário'}
            </button>
          </div>
        </form>
      </div>

      {modalLegal && (
        <div className="modal-overlay" style={{ zIndex: 10000 }}>
          <div className="modal-content glass-panel" style={{ maxWidth: '700px', height: '80vh', display: 'flex', flexDirection: 'column' }}>
            <button className="modal-close" onClick={() => setModalLegal(null)}>
              <X size={24} />
            </button>
            <h2 className="text-gradient" style={{ marginBottom: '1rem' }}>
              {modalLegal === 'termos' ? 'Termos de Uso' : 'Política de Privacidade (LGPD)'}
            </h2>
            <div style={{ flex: 1, overflowY: 'auto', paddingRight: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
              {modalLegal === 'termos' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <p>Bem-vindo ao Gerador de Currículos. Ao utilizar nossa plataforma, você concorda com os seguintes termos:</p>
                  <p><strong>1. Uso da Plataforma:</strong> O serviço é destinado exclusivamente ao preenchimento de dados para geração de documentos Pessoais (Currículos). O usuário é o único responsável pela veracidade dos dados inseridos.</p>
                  <p><strong>2. Propriedade Intelectual:</strong> A estrutura da plataforma, design e marca são de propriedade exclusiva do Gerador de Currículos.</p>
                  <p><strong>3. Responsabilidade:</strong> Não nos responsabilizamos pela aceitação ou não do currículo gerado em processos seletivos externos.</p>
                  <p><strong>4. Segurança:</strong> Você é responsável por manter o sigilo de sua senha de acesso.</p>
                  <p><em>Atualizado em: 03 de Abril de 2026.</em></p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <p>Sua privacidade é nossa prioridade. Em conformidade com a <strong>LGPD (Lei Geral de Proteção de Dados)</strong>, informamos como seus dados são tratados:</p>
                  <p><strong>1. Coleta de Dados:</strong> Coletamos Nome, CPF, Idade, E-mail, Telefone e Endereço para a finalidade exclusiva de preenchimento automático de seus currículos.</p>
                  <p><strong>2. Armazenamento:</strong> Seus dados são armazenados localmente e em nosso banco de dados seguro.</p>
                  <p><strong>3. Compartilhamento:</strong> O Gerador de Currículos não vende seus dados pessoais.</p>
                  <p><strong>4. Seus Direitos:</strong> Você tem o direito de acessar, corrigir ou solicitar a exclusão de seus dados.</p>
                </div>
              )}
            </div>
            <div style={{ marginTop: '20px', textAlign: 'right' }}>
              <button className="btn btn-primary" onClick={() => setModalLegal(null)} style={{ width: '120px' }}>Entendi</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
