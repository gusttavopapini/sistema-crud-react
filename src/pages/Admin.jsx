import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../services/userService';
import CalendarHeatmap from 'react-calendar-heatmap';
import 'react-calendar-heatmap/dist/styles.css';
import { Pencil, Check, X } from 'lucide-react';

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [heatmapData, setHeatmapData] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const navigate = useNavigate();

  const loadData = () => {
    const authId = sessionStorage.getItem('auth_id');
    const authUser = userService.getUserById(authId);
    if (!authUser || authUser.role !== 'admin') {
      navigate('/login');
      return;
    }
    setCurrentUser(authUser);
    setUsers(userService.getUsers());
    setHeatmapData(userService.getHeatmapData());
  };

  useEffect(() => { loadData(); }, []);

  const startEdit = (user) => {
    setEditingId(user.id);
    setEditData({
      nome: user.nome || '',
      email: user.email || '',
      telefone: user.telefone || '',
      idade: user.idade || '',
      endereco: { ...user.endereco },
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  const saveEdit = (userId) => {
    userService.updateUser(userId, editData);
    setEditingId(null);
    setEditData({});
    loadData();
  };

  const handleField = (field, value) => {
    setEditData(prev => ({ ...prev, [field]: value }));
  };

  const handleEndereco = (field, value) => {
    setEditData(prev => ({
      ...prev,
      endereco: { ...prev.endereco, [field]: value },
    }));
  };

  if (!currentUser) return null;

  return (
    <div className="admin-layout">
      <main className="admin-content" style={{ display: 'flex', flexDirection: 'column', gap: '30px', paddingTop: '2rem' }}>

        {/* Mapa de Calor */}
        <section className="glass-panel" style={{ padding: '30px' }}>
          <h3 style={{ marginTop: 0, marginBottom: '20px', color: 'var(--text-primary)' }}>Mapa de Calor (Atividades)</h3>
          <div style={{ width: '100%', maxWidth: '800px', margin: '0 auto' }}>
            <CalendarHeatmap
              startDate={new Date(new Date().setFullYear(new Date().getFullYear() - 1))}
              endDate={new Date()}
              values={heatmapData}
              classForValue={(value) => {
                if (!value || value.count === 0) return 'color-empty';
                return `color-scale-${Math.min(value.count, 4)}`;
              }}
              titleForValue={(value) => value ? `${value.count} interações em ${value.date}` : 'Sem atividades'}
            />
          </div>
          <style>{`
            .react-calendar-heatmap .color-empty { fill: rgba(255,255,255,0.05); }
            .react-calendar-heatmap .color-scale-1 { fill: rgba(79,70,229,0.3); }
            .react-calendar-heatmap .color-scale-2 { fill: rgba(79,70,229,0.5); }
            .react-calendar-heatmap .color-scale-3 { fill: rgba(79,70,229,0.75); }
            .react-calendar-heatmap .color-scale-4 { fill: #818CF8; }
            .react-calendar-heatmap text { fill: var(--text-secondary); font-size: 10px; }
          `}</style>
        </section>

        {/* Tabela de Usuários com Edição */}
        <section className="glass-panel" style={{ padding: '30px' }}>
          <h3 style={{ marginTop: 0, marginBottom: '8px', color: 'var(--text-primary)' }}>Gestão de Usuários</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '24px' }}>
            Clique em <strong style={{ color: 'var(--text-primary)' }}>Editar</strong> para atualizar nome, e-mail, telefone, idade e endereço. Senha e CPF não são editáveis aqui.
          </p>

          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>E-mail</th>
                  <th>Telefone</th>
                  <th>Idade</th>
                  <th>Cidade / Estado</th>
                  <th>LGPD (Aceite)</th>
                  <th style={{ textAlign: 'center' }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Nenhum usuário cadastrado.</td>
                  </tr>
                )}
                {users.map((user) => {
                  const isEditing = editingId === user.id;
                  return (
                    <tr key={user.id}>
                      <td>
                        {isEditing
                          ? <input className="form-input" style={inlineInput} value={editData.nome} onChange={e => handleField('nome', e.target.value)} />
                          : user.nome}
                      </td>
                      <td>
                        {isEditing
                          ? <input className="form-input" style={inlineInput} type="email" value={editData.email} onChange={e => handleField('email', e.target.value)} />
                          : user.email}
                      </td>
                      <td>
                        {isEditing
                          ? <input className="form-input" style={inlineInput} value={editData.telefone} onChange={e => handleField('telefone', e.target.value)} />
                          : user.telefone || '—'}
                      </td>
                      <td>
                        {isEditing
                          ? <input className="form-input" style={{ ...inlineInput, width: '60px' }} type="number" value={editData.idade} onChange={e => handleField('idade', e.target.value)} />
                          : user.idade || '—'}
                      </td>
                      <td>
                        {isEditing
                          ? (
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <input className="form-input" style={inlineInput} placeholder="Cidade" value={editData.endereco?.cidade || ''} onChange={e => handleEndereco('cidade', e.target.value)} />
                              <input className="form-input" style={{ ...inlineInput, width: '50px' }} placeholder="UF" maxLength={2} value={editData.endereco?.estado || ''} onChange={e => handleEndereco('estado', e.target.value.toUpperCase())} />
                            </div>
                          )
                          : `${user.endereco?.cidade || '—'}${user.endereco?.estado ? ` / ${user.endereco.estado}` : ''}`}
                      </td>
                      <td>
                        {user.aceitouTermos ? (
                          <div title={`Aceito em: ${new Date(user.dataAceite).toLocaleString('pt-BR')}`}>
                            <span style={{ 
                              backgroundColor: 'rgba(16, 185, 129, 0.15)', 
                              color: 'var(--success)', 
                              padding: '2px 8px', 
                              borderRadius: '99px', 
                              fontSize: '0.75rem', 
                              border: '1px solid rgba(16, 185, 129, 0.25)',
                              whiteSpace: 'nowrap'
                            }}>
                              {new Date(user.dataAceite).toLocaleDateString('pt-BR')}
                            </span>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>—</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          {isEditing ? (
                            <>
                              <button
                                className="btn"
                                onClick={() => saveEdit(user.id)}
                                style={{ padding: '5px 12px', background: 'rgba(16,185,129,0.15)', color: 'var(--success)', border: '1px solid rgba(16,185,129,0.35)', fontSize: '13px', gap: '5px', display: 'flex', alignItems: 'center' }}
                                title="Salvar"
                              >
                                <Check size={14} /> Salvar
                              </button>
                              <button
                                className="btn"
                                onClick={cancelEdit}
                                style={{ padding: '5px 10px', background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.25)', fontSize: '13px', display: 'flex', alignItems: 'center' }}
                                title="Cancelar"
                              >
                                <X size={14} />
                              </button>
                            </>
                          ) : (
                            <button
                              className="btn"
                              onClick={() => startEdit(user)}
                              style={{ padding: '5px 12px', background: 'rgba(79,70,229,0.12)', color: '#818CF8', border: '1px solid rgba(79,70,229,0.3)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '5px' }}
                              title="Editar"
                            >
                              <Pencil size={13} /> Editar
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </div>
  );
}

const inlineInput = { padding: '5px 8px', fontSize: '13px', width: '100%' };
