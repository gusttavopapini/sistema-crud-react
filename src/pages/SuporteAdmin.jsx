import React, { useState, useEffect, useRef } from 'react';
import { suporteService } from '../services/suporteService';
import { FaPaperPlane } from 'react-icons/fa';

export default function SuporteAdmin() {
  const [chamados, setChamados] = useState([]);
  const [chamadoAtivo, setChamadoAtivo] = useState(null);
  const [mensagem, setMensagem] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    carregarChamados();
  }, []);

  const carregarChamados = () => {
    setChamados(suporteService.getAllChamados());
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chamadoAtivo?.messages]);

  const handleSend = () => {
    if (!mensagem.trim() || !chamadoAtivo) return;
    const att = suporteService.enviarMensagem(chamadoAtivo.id, 'admin', mensagem);
    setChamadoAtivo(att);
    setMensagem('');
    carregarChamados(); // atualiza a lista esquerda (pra ver que respondeu)
  };

  return (
    <div style={{ display: 'flex', height: '80vh', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
      
      {/* Lista de Chamados */}
      <div style={{ width: '300px', borderRight: '1px solid #ccc', backgroundColor: '#f8f9fa', overflowY: 'auto' }}>
        <h3 style={{ padding: '15px', margin: 0, borderBottom: '1px solid #ddd', backgroundColor: '#e9ecef' }}>Tickets de Suporte</h3>
        {chamados.map(c => (
          <div 
            key={c.id} 
            onClick={() => setChamadoAtivo(c)}
            style={{ padding: '15px', borderBottom: '1px solid #eee', cursor: 'pointer', backgroundColor: chamadoAtivo?.id === c.id ? '#cce5ff' : 'transparent' }}>
            <strong style={{ display: 'block', fontSize: '15px' }}>{c.userName}</strong>
            <span style={{ fontSize: '12px', color: '#666' }}>{c.userEmail}</span>
          </div>
        ))}
        {chamados.length === 0 && <p style={{ padding: '15px', color: '#777' }}>Nenhum chamado aberto.</p>}
      </div>

      {/* Chat */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#fff' }}>
        {chamadoAtivo ? (
          <>
            <div style={{ padding: '15px', borderBottom: '1px solid #ccc', backgroundColor: '#f1f1f1' }}>
              <h4 style={{ margin: 0 }}>Conversa com {chamadoAtivo.userName}</h4>
            </div>
            
            <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {chamadoAtivo.messages.map((m, i) => (
                <div key={i} style={{ 
                  alignSelf: m.sender === 'admin' ? 'flex-end' : 'flex-start', 
                  backgroundColor: m.sender === 'admin' ? '#28a745' : '#e2e3e5', 
                  color: m.sender === 'admin' ? 'white' : 'black', 
                  padding: '10px 15px', borderRadius: '8px', maxWidth: '70%' 
                }}>
                  {m.text}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            
            <div style={{ padding: '15px', borderTop: '1px solid #ccc', display: 'flex', gap: '10px' }}>
              <input 
                type="text" 
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
                placeholder="Digite a resposta..."
                style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
              <button onClick={handleSend} style={{ padding: '10px 20px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                <FaPaperPlane />
              </button>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
            Selecione um ticket à esquerda para responder
          </div>
        )}
      </div>

    </div>
  );
}
