import { ChamadoSuporte } from '../models/ChamadoSuporte';

const SUPORTE_KEY = 'crud_suporte';

const getChamadosData = () => {
  return JSON.parse(localStorage.getItem(SUPORTE_KEY) || '[]');
};

export const suporteService = {
  getMeusChamados: (userId) => {
    return getChamadosData().filter(c => c.userId === userId);
  },

  getAllChamados: () => {
    return getChamadosData();
  },

  criarChamado: (userId, userEmail, userName, mensagemInicial) => {
    const chamados = getChamadosData();
    const novoChamado = new ChamadoSuporte(userId, userEmail, userName);
    
    novoChamado.messages.push({
      sender: 'user',
      text: mensagemInicial,
      timestamp: new Date().toISOString()
    });

    chamados.push(novoChamado);
    localStorage.setItem(SUPORTE_KEY, JSON.stringify(chamados));
    return novoChamado;
  },

  enviarMensagem: (chamadoId, sender, text) => {
    const chamados = getChamadosData();
    const index = chamados.findIndex(c => c.id === chamadoId);
    if (index === -1) return null;

    chamados[index].messages.push({
      sender, // 'user' ou 'admin'
      text,
      timestamp: new Date().toISOString()
    });

    localStorage.setItem(SUPORTE_KEY, JSON.stringify(chamados));
    return chamados[index];
  }
};
