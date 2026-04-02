import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Plus, Edit2, Trash2, User } from 'lucide-react';
import { userService } from '../services/userService';
import UserForm from './UserForm';

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const navigate = useNavigate();

  const loadData = () => {
    const authId = sessionStorage.getItem('auth_id');
    const authUser = userService.getUserById(authId);
    
    if (!authUser) {
      handleLogout();
      return;
    }
    
    // We patch roles here just in case they aren't fully localized in memory
    const role = (authUser.email === 'admin@admin.com' || authUser.email === 'gusttavopapini@gmail.com') ? 'admin' : (authUser.role || 'user');
    const mappedAuthUser = { ...authUser, role };
    setCurrentUser(mappedAuthUser);

    if (mappedAuthUser.role === 'admin') {
      setUsers(userService.getUsers());
    } else {
      setUsers([mappedAuthUser]);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('auth_id');
    navigate('/login');
  };

  const handleCreate = () => {
    setEditingUser(null);
    setIsModalOpen(true);
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Tem certeza que deseja excluir este usuário?')) {
      userService.deleteUser(id);
      loadData();
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    loadData(); // refresh data
  };

  if (!currentUser) return null; // loading state

  const isAdmin = currentUser.role === 'admin';

  return (
    <div className="admin-layout">
      <header className="admin-header">
        <h2 className="text-gradient">Painel de Usuários</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
            <User size={16} />
            <span style={{ fontSize: '0.875rem' }}>{currentUser.nome} ({isAdmin ? 'Admin' : 'Usuário'})</span>
          </div>
          <button className="btn btn-danger" onClick={handleLogout} style={{ padding: '0.5rem 1rem' }}>
            <LogOut size={16} /> Sair
          </button>
        </div>
      </header>

      <main className="admin-content">
        <div className="header-actions">
          <h3>{isAdmin ? 'Gestão de Usuários' : 'Meus Dados'}</h3>
          {isAdmin && (
            <button className="btn btn-primary" style={{ width: 'auto' }} onClick={handleCreate}>
              <Plus size={20} /> Novo Usuário
            </button>
          )}
        </div>

        <div className="data-table-container glass-panel">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>CPF</th>
                <th>Idade</th>
                <th>Email</th>
                <th>Telefone</th>
                <th>Cidade/UF</th>
                {isAdmin && <th style={{ width: '100px' }}>Ações</th>}
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.nome}</td>
                  <td>{user.cpf}</td>
                  <td>{user.idade}</td>
                  <td>{user.email}</td>
                  <td>{user.telefone}</td>
                  <td>{user.endereco.cidade} / {user.endereco.estado}</td>
                  {isAdmin && (
                    <td>
                      <div className="actions-cell">
                        <button 
                          className="btn btn-icon-only" 
                          style={{ color: 'var(--primary)', background: 'rgba(79,70,229,0.1)' }}
                          onClick={() => handleEdit(user)}
                          title="Editar"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          className="btn btn-icon-only btn-danger" 
                          onClick={() => handleDelete(user.id)}
                          disabled={user.email === 'admin@admin.com' || user.id === currentUser.id}
                          title={user.email === 'admin@admin.com' || user.id === currentUser.id ? 'Ação Bloqueada' : 'Excluir'}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? "7" : "6"} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                    Nenhum usuário encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>

      {isModalOpen && (
        <UserForm 
          user={editingUser} 
          onClose={handleModalClose} 
        />
      )}
    </div>
  );
}
