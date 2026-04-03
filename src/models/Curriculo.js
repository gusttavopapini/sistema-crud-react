export class Curriculo {
  /**
   * Classe que representa um Currículo.
   * Totalmente documentada em Português-BR para facilitar desenvolvimento local.
   */
  constructor(userId, profile, bio, professionalExperience, academicExperience, hardSkills, softSkills) {
    this.id = crypto.randomUUID(); // Identificador único do currículo
    this.userId = userId; // ID do usuário dono
    
    // Objeto profile: nome, idade, redesSociais (array de {nome: '', url: ''})
    this.profile = profile || {
      nome: '',
      idade: '',
      redesSociais: []
    };
    
    this.bio = bio || ''; // Texto curto de conhecimento
    
    // Array de { empresa, cargo, dataInicio, dataFim, descricao, atual: boolean }
    this.professionalExperience = professionalExperience || []; 
    
    // Array de { instituicao, curso, dataInicio, dataFim, linkCertificado, atual: boolean }
    this.academicExperience = academicExperience || []; 
    
    this.hardSkills = hardSkills || []; // Array de strings
    this.softSkills = softSkills || []; // Array de strings
  }
}
