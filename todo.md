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
- [ ] Criar tabela `subtasks` (subtarefas com checkbox)
- [ ] Criar tabela `activity_comments` (comentários do gestor/colaborador)
- [ ] Criar tabela `activity_approvals` (aprovação do gestor antes de conclusão)
- [ ] Criar tabela `time_tracking` (rastreamento de tempo gasto)
- [ ] Criar tabela `activity_attachments` (evidências/anexos)
- [ ] Adicionar campo `requiresApproval` em activities
- [ ] Adicionar campo `approvedBy` e `approvedAt` em activities

### Backend - Procedures tRPC
- [ ] Implementar `subtasks.create`
- [ ] Implementar `subtasks.toggle`
- [ ] Implementar `subtasks.delete`
- [ ] Implementar `comments.create`
- [ ] Implementar `comments.list`
- [ ] Implementar `comments.delete`
- [ ] Implementar `approvals.request`
- [ ] Implementar `approvals.approve`
- [ ] Implementar `approvals.reject`
- [ ] Implementar `timeTracking.start`
- [ ] Implementar `timeTracking.stop`
- [ ] Implementar `timeTracking.getTotalHours`
- [ ] Implementar `attachments.upload`
- [ ] Implementar `attachments.list`
- [ ] Implementar `reports.getPerformanceByUser`
- [ ] Implementar `reports.getCompletionMetrics`

### Frontend - Componentes
- [ ] Criar componente `ActivityDetails.tsx` com abas (Info, Subtarefas, Comentários, Aprovação, Tempo)
- [ ] Criar componente `SubtaskList.tsx` com checkbox interativo
- [ ] Criar componente `CommentSection.tsx` com thread de comentários
- [ ] Criar componente `ApprovalPanel.tsx` com botões de aprovar/rejeitar
- [ ] Criar componente `TimeTracker.tsx` com start/stop
- [ ] Criar componente `AttachmentUpload.tsx` com drag-and-drop
- [ ] Criar componente `PerformanceReport.tsx` com gráficos por colaborador

### Fluxo de Validação
- [ ] Colaborador cria atividade
- [ ] Colaborador marca subtarefas como concluídas
- [ ] Colaborador anexa evidências
- [ ] Colaborador marca como "Pronto para Revisão"
- [ ] Gestor recebe notificação
- [ ] Gestor revisa, comenta e aprova ou rejeita
- [ ] Se aprovado: atividade vai para "Concluído"
- [ ] Se rejeitado: volta para "Em Progresso" com comentário

### Relatórios
- [ ] Taxa de conclusão por colaborador
- [ ] Tempo médio de conclusão
- [ ] Atividades atrasadas por colaborador
- [ ] Qualidade (taxa de aprovação na primeira revisão)
- [ ] Produtividade (atividades concluídas por semana/mês)
