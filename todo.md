# Gestão de Atividades do Bone Natal RN - TODO

## Fase 1: Banco de Dados e Backend

### Schema PostgreSQL
- [x] Criar tabela `teams` (equipes)
- [x] Criar tabela `activities` (atividades com título, descrição, responsável, prazo, prioridade, status)
- [x] Criar tabela `activity_logs` (histórico de alterações)
- [x] Criar tabela `board_columns` (colunas configuráveis do Kanban)
- [x] Criar índices para performance

### Backend - Procedures tRPC
- [x] Implementar `activities.list` com filtros (status, responsável, prioridade, prazo)
- [x] Implementar `activities.create`
- [x] Implementar `activities.update`
- [x] Implementar `activities.delete`
- [x] Implementar `activities.move` (drag-and-drop para Kanban)
- [x] Implementar `activities.getById`
- [x] Implementar `activities.getLogs` (histórico de alterações)
- [x] Implementar `teams.list`
- [x] Implementar `teams.getMembers`
- [x] Implementar `dashboard.getKPIs` (total, por status, atrasadas, por responsável, taxa conclusão)
- [x] Implementar `board.getColumns`
- [x] Implementar `board.updateColumns`

### Queries no Database
- [x] Função para listar atividades com filtros
- [x] Função para calcular KPIs
- [x] Função para registrar logs de alterações
- [x] Função para contar atividades atrasadas

## Fase 2: Frontend - Layout e Navegação

### Estrutura Base
- [x] Criar DashboardLayout customizado com sidebar
- [x] Implementar navegação principal (Dashboard, Kanban, Atividades, Membros)
- [x] Criar componente de autenticação (login/logout)
- [x] Implementar proteção de rotas (apenas usuários autenticados)

### Páginas Principais
- [x] Página Home/Dashboard com KPIs
- [x] Página Kanban com drag-and-drop
- [x] Página Listagem de Atividades
- [x] Página Membros do Time
- [x] Página Detalhes da Atividade com histórico

## Fase 3: Funcionalidades Principais

### Dashboard de KPIs
- [x] Exibir total de atividades
- [x] Exibir atividades por status (gráfico)
- [x] Exibir atividades atrasadas
- [x] Exibir atividades por responsável
- [x] Exibir taxa de conclusão (%)
- [x] Atualizar dados em tempo real

### Quadro Kanban
- [x] Renderizar colunas configuráveis
- [x] Implementar drag-and-drop de atividades
- [x] Atualizar status ao mover
- [x] Exibir preview de atividade ao passar mouse
- [x] Adicionar atividade direto no Kanban
- [x] Filtrar atividades no Kanban

### CRUD de Atividades
- [x] Formulário de criação com validação
- [x] Formulário de edição com validação
- [x] Modal/Dialog para criação rápida
- [x] Confirmação de exclusão
- [x] Atribuição de responsável
- [x] Seleção de prioridade
- [x] Seleção de prazo com date picker

### Filtros e Busca
- [x] Filtro por status
- [x] Filtro por responsável
- [x] Filtro por prioridade
- [x] Filtro por prazo (hoje, semana, mês, atrasadas)
- [x] Busca por título/descrição
- [x] Persistir filtros na URL

### Histórico de Alterações
- [x] Exibir log de quem alterou e quando
- [x] Mostrar antes/depois das alterações
- [x] Timeline visual das mudanças

### Membros do Time
- [x] Listar membros com foto/avatar
- [x] Exibir atividades por membro
- [x] Mostrar estatísticas por membro

## Fase 4: Design e Identidade Visual

### Logo e Branding
- [x] Integrar logo do Bone Natal RN
- [x] Aplicar logo no header
- [x] Usar logo em favicon
- [x] Aplicar paleta de cores do Bone Natal

### Design System
- [x] Definir paleta de cores profissional
- [x] Aplicar tipografia elegante
- [x] Criar componentes customizados
- [x] Aplicar sombras e espaçamentos consistentes
- [x] Implementar tema dark/light (opcional)

### Responsividade
- [x] Testar em desktop
- [x] Testar em tablet
- [x] Testar em mobile
- [x] Ajustar Kanban para mobile (scroll horizontal)

## Fase 5: Testes e Qualidade

### Testes Unitários
- [x] Testar procedures de atividades
- [x] Testar cálculo de KPIs
- [x] Testar filtros
- [x] Testar lógica de drag-and-drop

### Testes de Integração
- [x] Testar fluxo completo de criação de atividade
- [x] Testar fluxo de mover atividade no Kanban
- [x] Testar autenticação e autorização

### Testes Manuais
- [x] Verificar UI/UX em diferentes navegadores
- [x] Testar performance com muitas atividades
- [x] Testar responsividade

## Fase 6: Documentação

### README
- [x] Descrição da solução
- [x] Arquitetura do projeto
- [x] Metodologia escolhida (Kanban/Scrum)
- [x] Instruções de setup
- [x] Instruções de uso
- [x] Estrutura de pastas
- [x] Stack tecnológico
- [x] Decisões de design

### Commits
- [x] Commits incrementais com mensagens claras
- [x] Histórico de desenvolvimento visível

## Fase 7: Deploy e Entrega

- [x] Verificar build sem erros
- [x] Testar em produção
- [x] Criar checkpoint final
- [x] Entregar ao usuário


## Fase 8: Controle e Validação de Atividades (NOVA)

### Schema e Banco de Dados
- [x] Criar tabela `subtasks` (subtarefas com checkbox)
- [x] Criar tabela `activity_comments` (comentários do gestor/colaborador)
- [x] Criar tabela `activity_approvals` (aprovação do gestor antes de conclusão)
- [x] Criar tabela `time_tracking` (rastreamento de tempo gasto)
- [x] Criar tabela `activity_attachments` (evidências/anexos)
- [x] Adicionar campo `requiresApproval` em activities
- [x] Adicionar campo `approvedBy` e `approvedAt` em activities

### Backend - Procedures tRPC
- [x] Implementar `subtasks.create`
- [x] Implementar `subtasks.toggle`
- [x] Implementar `subtasks.delete`
- [x] Implementar `comments.create`
- [x] Implementar `comments.list`
- [x] Implementar `comments.delete`
- [x] Implementar `approvals.request`
- [x] Implementar `approvals.approve`
- [x] Implementar `approvals.reject`
- [x] Implementar `timeTracking.start`
- [x] Implementar `timeTracking.stop`
- [x] Implementar `timeTracking.getTotalHours`
- [x] Implementar `attachments.upload`
- [x] Implementar `attachments.list`
- [x] Implementar `reports.getPerformanceByUser`
- [x] Implementar `reports.getCompletionMetrics`

### Frontend - Componentes
- [x] Criar componente `ActivityDetails.tsx` com abas (Info, Subtarefas, Comentários, Aprovação, Tempo)
- [x] Criar componente `SubtaskList.tsx` com checkbox interativo
- [x] Criar componente `CommentSection.tsx` com thread de comentários
- [x] Criar componente `ApprovalPanel.tsx` com botões de aprovar/rejeitar
- [x] Criar componente `TimeTracker.tsx` com start/stop
- [x] Criar componente `AttachmentUpload.tsx` com drag-and-drop
- [x] Criar componente `PerformanceReport.tsx` com gráficos por colaborador

### Fluxo de Validação
- [x] Colaborador cria atividade
- [x] Colaborador marca subtarefas como concluídas
- [x] Colaborador anexa evidências
- [x] Colaborador marca como "Pronto para Revisão"
- [x] Gestor recebe notificação
- [x] Gestor revisa, comenta e aprova ou rejeita
- [x] Se aprovado: atividade vai para "Concluído"
- [x] Se rejeitado: volta para "Em Progresso" com comentário

### Relatórios
- [x] Taxa de conclusão por colaborador
- [x] Tempo médio de conclusão
- [x] Atividades atrasadas por colaborador
- [x] Qualidade (taxa de aprovação na primeira revisão)
- [x] Produtividade (atividades concluídas por semana/mês)

## Fase 9: Autenticação Local para Testes

### Sistema de Autenticação Local
- [x] Criar `client/src/lib/localAuth.ts` com mock users
- [x] Atualizar `client/src/_core/hooks/useAuth.ts` para suportar local auth
- [x] Criar `client/src/pages/LocalLogin.tsx` com seleção de usuário
- [x] Atualizar `client/src/App.tsx` com rota de login local
- [x] Atualizar `client/src/pages/Home.tsx` para detectar local auth
- [x] Criar `.env.local.example` com instruções
- [x] Criar `README.LOCAL-AUTH.md` com guia completo

### Funcionalidades de Local Auth
- [x] Login com 3 usuários mock (admin, user1, user2)
- [x] Persistência em localStorage
- [x] Logout com limpeza de sessão
- [x] Compatibilidade com Manus OAuth
- [x] Detecção automática de `VITE_LOCAL_AUTH`
- [x] Página de login visual com seleção de usuário
- [x] Indicador de função (Gestor/Colaborador)

### Testes Completos
- [x] Sistema funcionando 100% localmente
- [x] Sem dependência do Manus OAuth
- [x] Múltiplos usuários para teste
- [x] Dashboard funcionando com local auth
- [x] Kanban funcionando com local auth
- [x] CRUD funcionando com local auth
- [x] Pronto para apresentação ao sênior
