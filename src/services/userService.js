import { Endereco } from '../models/Endereco';

const USERS_KEY = 'crud_users';

export const userService = {
  getUsers: () => {
    let users = [];
    const data = localStorage.getItem(USERS_KEY);
    if (!data) {
      // Create default admin user
      const adminUser = {
        id: crypto.randomUUID(),
        cpf: '000.000.000-00',
        nome: 'Admin',
        idade: 99,
        endereco: new Endereco('Rua Admin', '0', 'Cidade', 'Estado', '00000-000'),
        telefone: '(00) 00000-0000',
        email: 'admin@admin.com',
        senha: 'admin',
        role: 'admin'
      };
      users = [adminUser];
    } else {
      users = JSON.parse(data);
    }

    // Garante que o usuário Gustavo sempre exista no banco de dados local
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
        role: 'admin' // Definimos admin para você testar tudo!
      });
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } else if (!data) {
       localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    // Garante que o banco atualizado sempre contenha role em quem já estava no banco
    const patchedUsers = users.map(u => {
      if (!u.role) {
        return {
          ...u,
          role: (u.email === 'admin@admin.com' || u.email === 'gusttavopapini@gmail.com') ? 'admin' : 'user'
        };
      }
      return u;
    });
    
    // Salvar somente se houve alteração nos mapeamentos seria o ideal, mas vamos retornar renderizado:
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
      role: 'user', // Novos usuários sempre são criados como 'user'
      // Ensure we conform to Endereco class shape if object is passed.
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
    
    users[index] = {
      ...users[index],
      ...userData,
      endereco: new Endereco(
        userData.endereco.rua,
        userData.endereco.numero,
        userData.endereco.cidade,
        userData.endereco.estado,
        userData.endereco.cep
      )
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
    return user || null;
  }
};
