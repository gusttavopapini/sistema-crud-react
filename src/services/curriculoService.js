import { Curriculo } from '../models/Curriculo';

const CURRICULOS_KEY = 'crud_curriculos';

// Função auxiliar para inicializar dados
const getCurriculosData = () => {
  return JSON.parse(localStorage.getItem(CURRICULOS_KEY) || '[]');
};

export const curriculoService = {
  getCurriculosByUserId: (userId) => {
    const todos = getCurriculosData();
    return todos.filter(c => c.userId === userId);
  },

  getCurriculoById: (id) => {
    const todos = getCurriculosData();
    return todos.find(c => c.id === id);
  },

  createCurriculo: (curriculoData) => {
    const todos = getCurriculosData();
    // Instancia via modelo para garantir os campos caso não venham todos
    const novoCurriculo = new Curriculo(
      curriculoData.userId,
      curriculoData.profile,
      curriculoData.bio,
      curriculoData.professionalExperience,
      curriculoData.academicExperience,
      curriculoData.hardSkills,
      curriculoData.softSkills
    );
    todos.push(novoCurriculo);
    localStorage.setItem(CURRICULOS_KEY, JSON.stringify(todos));
    return novoCurriculo;
  },

  updateCurriculo: (id, novoData) => {
    const todos = getCurriculosData();
    const index = todos.findIndex(c => c.id === id);
    if (index === -1) return null;

    todos[index] = { ...todos[index], ...novoData };
    localStorage.setItem(CURRICULOS_KEY, JSON.stringify(todos));
    return todos[index];
  },

  deleteCurriculo: (id) => {
    const todos = getCurriculosData();
    const filtrados = todos.filter(c => c.id !== id);
    localStorage.setItem(CURRICULOS_KEY, JSON.stringify(filtrados));
    return true;
  }
};
