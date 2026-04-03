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
          style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#007BFF', color: 'white', border: 'none', cursor: 'pointer', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          <FaHeadset size={28} />
        </button>
      ) : (
        <div style={{ width: '300px', height: '400px', backgroundColor: 'white', borderRadius: '10px', boxShadow: '0 5px 15px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ backgroundColor: '#007BFF', color: 'white', padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FaHeadset /> Suporte
            </h4>
            <FaTimes style={{ cursor: 'pointer' }} onClick={() => setAberto(false)} />
          </div>
          
          <div style={{ flex: 1, padding: '10px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', backgroundColor: '#f9f9f9' }}>
            {meuChamado?.messages.map((m, i) => (
              <div key={i} style={{ alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start', backgroundColor: m.sender === 'user' ? '#007BFF' : '#E0E0E0', color: m.sender === 'user' ? 'white' : 'black', padding: '8px 12px', borderRadius: '8px', maxWidth: '80%', fontSize: '14px' }}>
                {m.text}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          
          <div style={{ padding: '10px', borderTop: '1px solid #ddd', display: 'flex', gap: '5px' }}>
            <input 
              type="text" 
              value={mensagem}
              onChange={(e) => setMensagem(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
              placeholder="Sua mensagem..."
              style={{ flex: 1, padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
            />
            <button onClick={handleSend} style={{ padding: '8px 15px', backgroundColor: '#007BFF', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
              <FaPaperPlane />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
