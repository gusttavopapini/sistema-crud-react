import { Endereco } from '../models/Endereco';

const USERS_KEY = 'crud_users';
const ACTIVITY_KEY = 'crud_activity_heatmap'; // Chave para o Mapa de Calor

export const userService = {
  getUsers: () => {
    let users = [];
    const data = localStorage.getItem(USERS_KEY);
    if (!data) {
      // Criação de usuário Admin padrão
      const adminUser = {
        id: crypto.randomUUID(),
        cpf: '000.000.000-00',
        nome: 'Admin',
        idade: 99,
        endereco: new Endereco('Rua Admin', '0', 'Cidade', 'Estado', '00000-000'),
        telefone: '(00) 00000-0000',
        email: 'admin@admin.com',
        senha: 'admin',
        role: 'admin',
        tempoDeUso: 0 // Novo campo
      };
      users = [adminUser];
    } else {
      users = JSON.parse(data);
    }

    // Garante que o usuário Gustavo sempre exista
    if (!users.find(u => u.email === 'gusttavopapini@gmail.com')) {
      users.push({
        id: crypto.randomUUID(),
        cpf: '123.456.789-00',
        nome: 'Gustavo Papini',
        idade: 30,
        endereco: new Endereco('Rua Automática', 'S/N', 'São Paulo', 'SP', '00000-000'),
        telefone: '(11) 90000-0000',
        email: 'gusttavopapini@gmail.com',
        senha: '123',
        role: 'admin',
        tempoDeUso: 0
      });
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } else if (!data) {
       localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    const patchedUsers = users.map(u => {
      let updatedUser = { ...u };
      if (!updatedUser.role) {
        updatedUser.role = (u.email === 'admin@admin.com' || u.email === 'gusttavopapini@gmail.com') ? 'admin' : 'user';
      }
      if (updatedUser.tempoDeUso === undefined) {
        updatedUser.tempoDeUso = 0; // Inicia tempo de uso para usuários antigos
      }
      return updatedUser;
    });
    
    return patchedUsers;
  },

  getUserById: (id) => {
    const users = userService.getUsers();
    return users.find(u => u.id === id);
  },

  createUser: (userData) => {
    const users = userService.getUsers();
    const newUser = {
      ...userData,
      id: crypto.randomUUID(),
      role: 'user',
      tempoDeUso: 0, // Inicia contador
      endereco: new Endereco(
        userData.endereco.rua,
        userData.endereco.numero,
        userData.endereco.cidade,
        userData.endereco.estado,
        userData.endereco.cep
      )
    };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return newUser;
  },

  updateUser: (id, userData) => {
    const users = userService.getUsers();
    const index = users.findIndex(u => u.id === id);
    if (index === -1) return false;

    const existing = users[index];
    const mergedEndereco = {
      rua: userData.endereco?.rua ?? existing.endereco?.rua ?? '',
      numero: userData.endereco?.numero ?? existing.endereco?.numero ?? '',
      cidade: userData.endereco?.cidade ?? existing.endereco?.cidade ?? '',
      estado: userData.endereco?.estado ?? existing.endereco?.estado ?? '',
      cep: userData.endereco?.cep ?? existing.endereco?.cep ?? '',
    };

    users[index] = {
      ...existing,
      ...userData,
      endereco: new Endereco(
        mergedEndereco.rua,
        mergedEndereco.numero,
        mergedEndereco.cidade,
        mergedEndereco.estado,
        mergedEndereco.cep
      ),
      // Campos protegidos — nunca sobrescreve via updateUser
      senha: existing.senha,
      cpf: existing.cpf,
      role: existing.role,
    };

    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return true;
  },

  deleteUser: (id) => {
    const users = userService.getUsers();
    const remain = users.filter(u => u.id !== id);
    localStorage.setItem(USERS_KEY, JSON.stringify(remain));
    return true;
  },

  validateLogin: (email, senha) => {
    const users = userService.getUsers();
    const user = users.find(u => u.email === email && u.senha === senha);
    if (user) {
        // Registra atividade assim que o usuário loga
        userService.logActivity(user.id);
    }
    return user || null;
  },

  /**
   * Métodos novos de Análise (Heatmap)
   */
  logActivity: (userId) => {
    try {
        const today = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
        let heatmap = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '[]');
        const dayIndex = heatmap.findIndex(h => h.date === today);
        
        if (dayIndex !== -1) {
            heatmap[dayIndex].count += 1;
        } else {
            heatmap.push({ date: today, count: 1 });
        }
        localStorage.setItem(ACTIVITY_KEY, JSON.stringify(heatmap));
        
        // Simula acréscimo de tempo de uso a cada login
        const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex !== -1) {
            users[userIndex].tempoDeUso = (users[userIndex].tempoDeUso || 0) + 10; // += 10 minutos simulados
            localStorage.setItem(USERS_KEY, JSON.stringify(users));
        }
    } catch(e) {
        console.error("Erro ao registrar atividade: ", e);
    }
  },

  getHeatmapData: () => {
    return JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '[]');
  }
};
