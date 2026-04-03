export class ChamadoSuporte {
  /**
   * Representa uma requisição de suporte do usuário
   */
  constructor(userId, userEmail, userName) {
    this.id = crypto.randomUUID();
    this.userId = userId;
    this.userEmail = userEmail;
    this.userName = userName;
    this.createdAt = new Date().toISOString();
    
    // Mensagens da conversa: { sender: 'user' | 'admin', text: '...', timestamp: '...' }
    this.messages = [];
  }
}
