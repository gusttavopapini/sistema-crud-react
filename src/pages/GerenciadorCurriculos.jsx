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
    <div style={{ maxWidth: '800px', margin: '40px auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Meus Currículos</h2>
        <button 
          onClick={() => nav('/usuario/curriculo/novo')}
          style={{ padding: '10px 15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <FaPlus /> Novo Currículo
        </button>
      </div>

      {curriculos.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
          <p style={{ color: '#6c757d', fontSize: '18px' }}>Você ainda não tem nenhum currículo cadastrado.</p>
          <p style={{ color: '#6c757d' }}>Clique no botão acima para criar criar um novíssimo currículo atrativo.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {curriculos.map(c => (
            <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 20px', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <FaFilePdf size={30} color="#dc3545" />
                <div>
                  <h4 style={{ margin: 0 }}>Currículo: {c.profile.nome || 'Sem Nome'}</h4>
                  <span style={{ fontSize: '13px', color: '#666' }}>Atualizado recentemente</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => nav(`/usuario/curriculo/${c.id}`)} style={{ padding: '8px', backgroundColor: '#007BFF', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }} title="Editar">
                  <FaEdit />
                </button>
                <button onClick={() => handleExcluir(c.id)} style={{ padding: '8px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }} title="Excluir">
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
