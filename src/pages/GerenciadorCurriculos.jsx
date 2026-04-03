import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { curriculoService } from '../services/curriculoService';
import { FaPlus, FaEdit, FaTrash, FaFilePdf } from 'react-icons/fa';

export default function GerenciadorCurriculos() {
  const [curriculos, setCurriculos] = useState([]);
  const authId = sessionStorage.getItem('auth_id');
  const nav = useNavigate();

  useEffect(() => {
    carregar();
  }, [authId]);

  const carregar = () => {
    if (authId) {
      setCurriculos(curriculoService.getCurriculosByUserId(authId));
    }
  };

  const handleExcluir = (id) => {
    if (window.confirm("Deseja realmente excluir este currículo?")) {
      curriculoService.deleteCurriculo(id);
      carregar();
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ color: 'var(--text-primary)', margin: 0 }}>Meus Currículos</h2>
        <button 
          onClick={() => nav('/usuario/curriculo/novo')}
          className="btn btn-primary"
          style={{ padding: '10px 20px' }}
        >
          <FaPlus /> Novo Currículo
        </button>
      </div>

      {curriculos.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '50px 40px' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '18px' }}>Você ainda não tem nenhum currículo cadastrado.</p>
          <p style={{ color: 'var(--text-secondary)' }}>Clique no botão acima para criar um novíssimo currículo atrativo.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {curriculos.map(c => (
            <div key={c.id} className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 25px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <FaFilePdf size={30} color="#818CF8" />
                <div>
                  <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>Currículo: {c.profile.nome || 'Sem Nome'}</h4>
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Atualizado recentemente</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => nav(`/usuario/curriculo/${c.id}`)} className="btn btn-primary" style={{ padding: '8px 14px' }} title="Editar">
                  <FaEdit />
                </button>
                <button onClick={() => handleExcluir(c.id)} className="btn btn-danger" style={{ padding: '8px 14px' }} title="Excluir">
                  <FaTrash />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
