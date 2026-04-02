
# 🚀 Sistema CRUD - Gestão de Usuários

Este é um sistema completo de Gerenciamento de Usuários (CRUD) desenvolvido com **React** e **Vite**, focado em uma experiência de usuário moderna com estética *Glassmorphism* e suporte a múltiplos níveis de acesso.

---

## 📸 Visualização do Sistema

<div align="center">
  <img src="./public/screenshots/login.png" width="45%" alt="Tela de Login" />
  <img src="./public/screenshots/admin.png" width="45%" alt="Painel Admin" />
  <br />
  <img src="./public/screenshots/user_panel.png" width="45%" alt="Painel Usuário" />
  <img src="./public/screenshots/form.png" width="45%" alt="Formulário" />
</div>

---

## 🛠️ Tecnologias Utilizadas
- **Vite**: Build tool ultrarrápido.
- **Lucide React**: Biblioteca de ícones elegantes.
- **Vanilla CSS**: Estilização customizada com variáveis CSS e efeitos de desfoque (backdrop-filter).
- **LocalStorage**: Persistência de dados diretamente no navegador.

---

## 📋 Funcionalidades Principal

- **Autenticação**: Sistema de login seguro com validação de credenciais.
- **Cadastro de Usuários**: Fluxo de registro para novos usuários.
- **Painel Administrativo**: Visualização tabular de todos os usuários cadastrados.
- **Gestão Completa (CRUD)**: Criação, Leitura, Atualização e Exclusão de registros.
- **Níveis de Acesso**: Diferenciação funcional entre Administradores e Usuários comuns.
- **Design Responsivo**: Interface adaptável e visualmente atraente.

---

## 🔐 Níveis de Acesso e Permissões

O sistema diferencia os usuários em dois tipos principais:

### 1. Administrador (`admin`)
- **Visualização**: Tem acesso à lista completa de todos os usuários cadastrados no sistema.
- **Criação**: Pode cadastrar novos usuários manualmente através do botão "Novo Usuário".
- **Edição**: Pode alterar qualquer informação de qualquer usuário.
- **Exclusão**: Pode remover usuários (exceto a si próprio e o administrador principal).
- **Identificação**: Exibido como "Nome (Admin)" no cabeçalho.

### 2. Usuário Comum (`user`)
- **Visualização**: Tem acesso apenas aos seus próprios dados pessoais.
- **Restrição**: Não visualiza o botão de criação nem as ações de edição/exclusão na tabela.
- **Identificação**: Exibido como "Nome (Usuário)" no cabeçalho.

---

## 🔄 Fluxo das Telas

### 1. Tela de Login (Entrada)
É a porta de entrada do sistema.
- **Campos**: E-mail e Senha.
- **Ações**: 
  - **Entrar no Painel**: Valida os dados e redireciona para a dashboard.
  - **Cadastre-se Gratuitamente**: Abre o formulário de cadastro para novos usuários.

### 2. Tela de Cadastro / Edição (Modal)
Um formulário detalhado que garante a integridade dos dados coletados.
- **Dados Pessoais**: Nome Completo, CPF (com máscara), Idade, Telefone, E-mail e Senha.
- **Endereço**: Rua, Número, Cidade, Estado e CEP.
- **Validação**: Campos obrigatórios garantem que nenhum dado essencial seja omitido.

### 3. Painel de Controle (Dashboard)
A tela principal após o login, que se adapta ao tipo de usuário.
- **Cabeçalho**: Exibe o nome do usuário logado, seu papel e o botão de "Sair".
- **Área de Ações**: Onde administradores encontram o botão para novos cadastros.
- **Tabela de Dados**: Exibição organizada dos usuários (Todos para Admin, apenas o próprio para User).

---

## 🚀 Como Executar o Projeto

1. **Instalar Dependências**:
   ```bash
   npm install
   ```

2. **Iniciar em Modo de Desenvolvimento**:
   ```bash
   npm run dev
   ```

3. **Acessar o Sistema**:
   Abra o navegador no endereço indicado pelo terminal (geralmente `http://localhost:5173`).

---

## 🔑 Credenciais de Teste (Padrão)

O sistema já vem com usuários pré-configurados para facilitar o teste imediato das permissões:

| Tipo | E-mail | Senha |
| :--- | :--- | :--- |
| **Administrador** | `admin@admin.com` | `admin` |
| **Administrador** | `gusttavopapini@gmail.com` | `123` |

> [!NOTE]
> Novos usuários criados através do botão "Cadastre-se" na tela de login são definidos automaticamente com o papel de **Usuário Comum (`user`)**.

---

Desenvolvido com ❤️ por Antigravity.
