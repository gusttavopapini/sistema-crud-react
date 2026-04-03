# 🚀 Sistema Avançado de Gestão, Currículos e Suporte

Este é um ecossistema completo de gestão e ferramentas de empregabilidade desenvolvido em **React** e **Vite**, projetado para unir recursos avançados de recrutamento, dashboard analítico e suporte em tempo real, sob uma interface de usuário moderna.

> [!IMPORTANT]
> Desenvolvido **exclusivamente** por **Gustavo Papini**. Nenhuma outra autoria se aplica a este projeto.

---

## 🛠️ Inovações e Ferramentas

- **Exportação A4 de Alta Fidelidade**: Utilizamos `jspdf` e `html2canvas` para transformar o currículo renderizado na tela em um documento oficial, respeitando proporções A4, mantendo os designs minimalistas muito bem avaliados por recrutadores atuais.
- **Heatmap Analítico**: O painel do Administrador conta com um mapa de calor (`react-calendar-heatmap`) estilo contribuições do GitHub, revelando de forma imediata e visual os dias de maior acesso e tempo de uso de toda a plataforma de forma consolidada e agregada ao histórico de tempo por usuário.
- **Micro-interações e Qualidade visual**: Utilização de `react-icons`, classes CSS robustas de layout em grid e Flexbox para split-screen interativo em tempo real durante o input e modificação de redes sociais com select boxes.

---

## 📋 Funcionalidades em Destaque

### 📄 1. Gerador Inteligente de Currículos
O sistema migrou de um simples CRUD para uma plataforma focada em carreira.
- **Layout Split-Screen**: De um lado você insere seus dados e constrói seus links (com *Redes Sociais* ilimitadas). Do outro, vê o currículo tomando forma automaticamente antes da impressão.
- **Medidor Analítico de Bio (Força)**: Não sabe quanto escrever? Inserimos um identificador baseado em melhores práticas de RH (barras de progresso entre *Fraco*, *Médio* e *Ótimo* baseadas no total e densidade de caracteres de 100 a 500 max).
- **Múltiplos Currículos**: O perfil de usuário armazena diversos currículos. Edite um CV para Vendas e outro para Programação sob a mesma conta.
- **Botão Baixar PDF**: Geração pontual do formato ideal para envio em apenas um clique.

### 🎧 2. Sistema de Suporte Integrado (Chat)
- **Chat Flutuante (Usuário)**: Um componente acessível constantemente no layout do usuário permite abrir chamados e conversar diretamente com a administração da plataforma em tempo real via persistência reativa (simulada).
- **Caixa de Entrada (Admin)**: Tela no painel de controle administrativo na rota `/admin/suporte` separando os chamados, destacando e-mails, com lista rolável à esquerda e bate-papo contextual na direita.

### 🛡️ 3. Controle e Privacidade do Painel Admin
A segurança foi reforçada na visão funcional e de responsabilidade de dados:
- **Zero-Password UI**: A tabela de controle corporativo não transita ou exibe senhas.
- **Permissões Refinadas**: Administradores acessam visualização em `Dashboard` com gráfico térmico e listagem resumida apenas de Nome e Interações/Tempo de Uso de cada usuário.

---

## 🔐 Níveis de Acesso e Permissões

### Administrador (`admin`)
- Painel focado em monitoramento com Mapa de Calor.
- Visualização limitada de usuários na Dashboard (proteção de dados PII).
- Acesso à aba de **Helpdesk/Suporte**. Não pode alterar ou ler currículos individuais.

### Usuário Comum (`user`)
- Cria múltiplos currículos otimizados para ATS.
- Exporta PDFs limpos e atrativos focados em hard e soft skills divididas.
- Acesso à aba *Meu Perfil* para gestão de endereço (rua, cep, etc) de forma contínua.

---

## 🚀 Como Executar o Projeto

1. **Instalar Dependências** (incluindo as adicionadas recentemente):
   ```bash
   npm install
   ```

2. **Iniciar em Modo de Desenvolvimento**:
   ```bash
   npm run dev
   ```

3. **Acessar o Sistema**:
   Abra seu navegador na URL (geralmente `http://localhost:5173`).

---

## 🔑 Credenciais Iniciais de Inicialização e Teste

| Perfil | E-mail | Senha |
| :--- | :--- | :--- |
| **Administrador Master** | `gusttavopapini@gmail.com` | `123` |
| **Administrador** | `admin@admin.com` | `admin` |

Qualquer outra conta criada se tornará um usuário comum preparado para criar os melhores currículos da web!

> Desenvolvido exclusivamente por Gustavo Papini
