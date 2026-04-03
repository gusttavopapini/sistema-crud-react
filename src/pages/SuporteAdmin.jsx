import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { suporteService } from '../services/suporteService';
import { FaPaperPlane } from 'react-icons/fa';
import { ArrowLeft, MessageSquare } from 'lucide-react';

export default function SuporteAdmin() {
  const [chamados, setChamados] = useState([]);
  const [chamadoAtivo, setChamadoAtivo] = useState(null);
  const [mensagem, setMensagem] = useState('');
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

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
    <div className="admin-layout">
      <main className="admin-content">
        <div style={{ marginBottom: '20px' }}>
           <button 
             onClick={() => navigate('/admin')} 
             className="btn" 
             style={{ background: 'transparent', color: 'var(--text-secondary)', padding: '0', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}
           >
             <ArrowLeft size={18} /> Voltar ao Dashboard
           </button>
        </div>

        <div className="glass-panel" style={{ display: 'flex', height: '75vh', overflow: 'hidden' }}>
          
          {/* Lista de Chamados */}
          <div style={{ width: '320px', borderRight: '1px solid var(--border)', backgroundColor: 'rgba(15, 23, 42, 0.3)', overflowY: 'auto' }}>
            <h3 style={{ padding: '20px', margin: 0, borderBottom: '1px solid var(--border)', color: 'var(--text-primary)', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <MessageSquare size={18} color="#818CF8" /> Tickets de Suporte
            </h3>
            {chamados.map(c => (
              <div 
                key={c.id} 
                onClick={() => setChamadoAtivo(c)}
                style={{ 
                  padding: '15px', 
                  borderBottom: '1px solid var(--border)', 
                  cursor: 'pointer', 
                  backgroundColor: chamadoAtivo?.id === c.id ? 'rgba(79, 70, 229, 0.2)' : 'transparent',
                  transition: 'background-color 0.2s'
                }}>
                <strong style={{ display: 'block', fontSize: '15px', color: 'var(--text-primary)' }}>{c.userName}</strong>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{c.userEmail}</span>
              </div>
            ))}
            {chamados.length === 0 && <p style={{ padding: '15px', color: 'var(--text-secondary)' }}>Nenhum chamado aberto.</p>}
          </div>

          {/* Chat */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'transparent' }}>
            {chamadoAtivo ? (
              <>
                <div style={{ padding: '15px', borderBottom: '1px solid var(--border)', backgroundColor: 'rgba(0,0,0,0.2)' }}>
                  <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>Conversa com {chamadoAtivo.userName}</h4>
                </div>
                
                <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {chamadoAtivo.messages.map((m, i) => (
                    <div key={i} style={{ 
                      alignSelf: m.sender === 'admin' ? 'flex-end' : 'flex-start', 
                      backgroundColor: m.sender === 'admin' ? 'var(--primary)' : 'rgba(255,255,255,0.1)', 
                      color: 'var(--text-primary)', 
                      padding: '10px 15px', 
                      borderRadius: '8px', 
                      maxWidth: '70%',
                      border: m.sender !== 'admin' ? '1px solid var(--border)' : 'none'
                    }}>
                      {m.text}
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
                
                <div style={{ padding: '15px', borderTop: '1px solid var(--border)', display: 'flex', gap: '10px', backgroundColor: 'rgba(0,0,0,0.2)' }}>
                  <input 
                    type="text" 
                    className="form-input"
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
                    placeholder="Digite a resposta..."
                    style={{ flex: 1, margin: 0 }}
                  />
                  <button onClick={handleSend} className="btn btn-primary" style={{ width: 'auto', padding: '10px 20px' }}>
                    <FaPaperPlane />
                  </button>
                </div>
              </>
            ) : (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                Selecione um ticket à esquerda para responder
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
