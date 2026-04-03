import React, { useState, useEffect, useRef } from 'react';
import { FaHeadset, FaTimes, FaPaperPlane } from 'react-icons/fa';
import { suporteService } from '../services/suporteService';
import { userService } from '../services/userService';

// Usaremos sessionStorage para pegar o auth_id do usuário que está logado localmente
export const ChatSuporteFlutuante = () => {
  const [aberto, setAberto] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [meuChamado, setMeuChamado] = useState(null);
  const authId = sessionStorage.getItem('auth_id');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (authId) {
      // Cria/Recupera chamado do usuario autenticado
      const chamados = suporteService.getMeusChamados(authId);
      if (chamados.length > 0) {
        setMeuChamado(chamados[0]); // assume o primeiro chamado ativo
      }
    }
  }, [authId, aberto]); // Recarrega se abrir

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [meuChamado?.messages]);

  const handleSend = () => {
    if (!mensagem.trim() || !authId) return;

    if (!meuChamado) {
      const u = userService.getUserById(authId);
      if (u) {
        const novo = suporteService.criarChamado(authId, u.email, u.nome, mensagem);
        setMeuChamado(novo);
      }
    } else {
      const att = suporteService.enviarMensagem(meuChamado.id, 'user', mensagem);
      setMeuChamado(att);
    }
    setMensagem('');
  };

  if (!authId) return null; // Não mostra suporte pra não logados

  return (
    <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 9999 }}>
      {!aberto ? (
        <button 
          onClick={() => setAberto(true)}
          className="btn btn-primary"
          style={{ width: '60px', height: '60px', borderRadius: '50%', padding: 0, boxShadow: '0 4px 10px rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <FaHeadset size={28} />
        </button>
      ) : (
        <div className="glass-panel" style={{ width: '300px', height: '400px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ backgroundColor: 'rgba(0,0,0,0.3)', padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
            <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
              <FaHeadset /> Suporte
            </h4>
            <FaTimes style={{ cursor: 'pointer', color: 'var(--text-secondary)' }} onClick={() => setAberto(false)} />
          </div>
          
          <div style={{ flex: 1, padding: '15px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', backgroundColor: 'transparent' }}>
            {meuChamado?.messages.map((m, i) => (
              <div key={i} style={{ 
                alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start', 
                backgroundColor: m.sender === 'user' ? 'var(--primary)' : 'rgba(255,255,255,0.1)', 
                color: 'var(--text-primary)', 
                padding: '10px 15px', 
                borderRadius: '8px', 
                maxWidth: '85%', 
                fontSize: '14px',
                border: m.sender !== 'user' ? '1px solid var(--border)' : 'none'
              }}>
                {m.text}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          
          <div style={{ padding: '15px', borderTop: '1px solid var(--border)', display: 'flex', gap: '10px', backgroundColor: 'rgba(0,0,0,0.3)' }}>
            <input 
              type="text" 
              className="form-input"
              value={mensagem}
              onChange={(e) => setMensagem(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
              placeholder="Sua mensagem..."
              style={{ flex: 1 }}
            />
            <button className="btn btn-primary" onClick={handleSend} style={{ width: 'auto', padding: '10px' }}>
              <FaPaperPlane />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
