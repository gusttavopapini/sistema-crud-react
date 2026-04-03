import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';
import { userService } from '../services/userService';
import CalendarHeatmap from 'react-calendar-heatmap';
import 'react-calendar-heatmap/dist/styles.css';

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [heatmapData, setHeatmapData] = useState([]);
  const navigate = useNavigate();

  const loadData = () => {
    const authId = sessionStorage.getItem('auth_id');
    const authUser = userService.getUserById(authId);
    
    if (!authUser || authUser.role !== 'admin') {
      // Somente admin entra aqui
      navigate('/login');
      return;
    }
    
    setCurrentUser(authUser);
    setUsers(userService.getUsers());
    setHeatmapData(userService.getHeatmapData());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('auth_id');
    navigate('/login');
  };

  if (!currentUser) return null; // loading state

  return (
    <div className="admin-layout" style={{ backgroundColor: '#f0f2f5', minHeight: '100vh', paddingBottom: '40px' }}>
      <header className="admin-header" style={{ padding: '20px', backgroundColor: '#fff', borderBottom: '1px solid #ccc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="text-gradient" style={{ margin: 0 }}>Painel de Controle Admin</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn" onClick={() => navigate('/admin/suporte')} style={{ padding: '0.5rem 1rem', background: '#28a745', color: 'white', borderRadius: '4px', border: 'none', cursor: 'pointer' }}>
            Ir para Chat Suporte
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#555' }}>
            <User size={16} />
            <span style={{ fontSize: '0.875rem' }}>{currentUser.nome} (Admin)</span>
          </div>
          <button className="btn btn-danger" onClick={handleLogout} style={{ padding: '0.5rem 1rem', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            <LogOut size={16} /> Sair
          </button>
        </div>
      </header>

      <main className="admin-content" style={{ maxWidth: '1200px', margin: '40px auto', display: 'flex', flexDirection: 'column', gap: '30px' }}>
        
        {/* Painel do Mapa de Calor */}
        <section style={{ backgroundColor: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#333' }}>Mapa de Calor (Atividades dos Usuários)</h3>
          <div style={{ width: '100%', maxWidth: '800px', margin: '0 auto' }}>
            <CalendarHeatmap
              startDate={new Date(new Date().setFullYear(new Date().getFullYear() - 1))}
              endDate={new Date()}
              values={heatmapData}
              classForValue={(value) => {
                if (!value || value.count === 0) {
                  return 'color-empty';
                }
                return `color-scale-${Math.min(value.count, 4)}`; // Simples scala
              }}
              titleForValue={(value) => value ? `${value.count} interações em ${value.date}` : 'Sem atividades'}
            />
          </div>
          <style>{`
            .react-calendar-heatmap .color-empty { fill: #ebedf0; }
            .react-calendar-heatmap .color-scale-1 { fill: #c6e48b; }
            .react-calendar-heatmap .color-scale-2 { fill: #7bc96f; }
            .react-calendar-heatmap .color-scale-3 { fill: #239a3b; }
            .react-calendar-heatmap .color-scale-4 { fill: #196127; }
          `}</style>
        </section>

        {/* Lista de Usuários - Restrita */}
        <section style={{ backgroundColor: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#333' }}>Relatório de Usuários (Dados Simplificados)</h3>
          <p style={{ color: '#666', fontSize: '13px', marginBottom: '20px' }}>Por segurança, as permissões de administrador permitem visualizar somente NOME e TEMPO DE USO. Senhas e dados pessoais não são exibidos.</p>
          
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa', textAlign: 'left', borderBottom: '2px solid #ddd' }}>
                <th style={{ padding: '12px' }}>Nome do Usuário</th>
                <th style={{ padding: '12px' }}>Tempo de Uso (Interações)</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '12px', color: '#111' }}>{user.nome}</td>
                  <td style={{ padding: '12px', color: '#555' }}>
                    {user.tempoDeUso > 0 ? `${user.tempoDeUso} min` : 'Pouca Atividade'}
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan="2" style={{ textAlign: 'center', padding: '20px', color: '#777' }}>
                    Nenhum usuário cadastrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}
