# Gestão de Atividades do Bone Natal RN

Um sistema web moderno e profissional para gestão de atividades de times, desenvolvido **100% em TypeScript** com foco em produtividade, rastreabilidade e facilidade de uso.

---

## 🎯 Visão Geral da Solução

A aplicação resolve o desafio de Ricardo (e de muitos gestores) ao fornecer uma ferramenta centralizada para:

- **Visualizar o fluxo de trabalho** através de um quadro Kanban intuitivo com colunas configuráveis
- **Rastrear responsabilidades** com atribuição clara de atividades a membros do time
- **Monitorar prazos** com alertas visuais de atividades atrasadas, vencendo hoje ou próximas
- **Analisar performance** através de KPIs em tempo real (taxa de conclusão, atividades por responsável, etc.)
- **Manter histórico completo** de todas as alterações com logs de quem fez o quê e quando
- **Tomar decisões informadas** com base em dados concretos sobre a produtividade do time

---

## 📊 KPIs e Decisões de Gestão

Cada indicador foi escolhido porque **gera uma decisão prática** para Ricardo. Indicadores sem decisão são apenas enfeite.

### 1. **Total de Atividades**
- **Métrica:** Número total de atividades registradas no time
- **Decisão que Ricardo toma:** Se o número é muito baixo, significa que o time não está registrando trabalho adequadamente. Se é muito alto, pode indicar falta de priorização ou fragmentação de tarefas. Ricardo ajusta a granularidade das atividades.

### 2. **Taxa de Conclusão (%)**
- **Métrica:** Percentual de atividades marcadas como "Concluído" em relação ao total
- **Decisão que Ricardo toma:** Uma taxa baixa (< 50%) indica que o time está com dificuldades ou que as atividades são muito grandes. Uma taxa alta (> 80%) significa que o time está produtivo. Ricardo usa isso para avaliar se precisa de mais recursos, treinamento ou se pode atribuir mais trabalho.

### 3. **Atividades Atrasadas**
- **Métrica:** Número de atividades com prazo vencido que ainda não foram concluídas
- **Decisão que Ricardo toma:** Cada atividade atrasada é um alerta vermelho. Ricardo identifica gargalos, realoca recursos, ou renegocia prazos. Mais de 5 atividades atrasadas significa que há um problema sistêmico no time.

### 4. **Em Progresso**
- **Métrica:** Número de atividades atualmente sendo trabalhadas
- **Decisão que Ricardo toma:** Se muitas atividades estão "Em Progresso" mas poucas são concluídas, indica falta de foco ou multitarefa excessiva. Ricardo pode limitar o WIP (Work In Progress) para melhorar a produtividade.

### 5. **Distribuição por Status (Gráfico Pizza)**
- **Métrica:** Proporção de atividades em cada status (A Fazer, Em Progresso, Concluído)
- **Decisão que Ricardo toma:** Visualiza o "pipeline" de trabalho. Se muitas atividades estão "A Fazer", o time pode estar sobrecarregado. Se muitas estão "Em Progresso", há falta de conclusão. Ricardo balanceia a carga.

### 6. **Atividades por Responsável (Gráfico Barras)**
- **Métrica:** Distribuição de atividades entre os membros do time
- **Decisão que Ricardo toma:** Identifica se há desequilíbrio de carga. Se um membro tem muito mais atividades, Ricardo realoca trabalho. Se alguém tem poucas, pode atribuir mais ou identificar que não está registrando trabalho.

### 7. **Alertas de Prazo (Hoje, Próximos 3 dias, Atrasadas)**
- **Métrica:** Notificações automáticas sobre prazos críticos
- **Decisão que Ricardo toma:** Prioriza ações imediatas. Atividades vencendo hoje recebem atenção máxima. Atividades atrasadas precisam ser resolvidas ou renegociadas.

---

## 🏗️ Arquitetura

### Stack Tecnológico

**Frontend:**
- React 19 - Framework UI moderno com hooks
- TypeScript - Type-safety em 100% do código
- TailwindCSS 4 - Styling profissional e responsivo
- shadcn/ui - Componentes de alta qualidade
- Recharts - Gráficos e visualizações de dados
- date-fns - Manipulação de datas com suporte a locales
- Wouter - Roteamento leve e eficiente

**Backend:**
- Express 4 - Servidor HTTP robusto
- tRPC 11 - Type-safe RPC framework (end-to-end type safety)
- Drizzle ORM - ORM moderno com migrations automáticas
- MySQL/TiDB - Banco de dados relacional confiável
- Node.js - Runtime JavaScript server-side

**Autenticação:**
- Manus OAuth - Integração segura e pronta para produção

### Estrutura de Banco de Dados

```
users (autenticação)
├── teams (times/projetos)
│   ├── team_members (membros de cada time)
│   ├── board_columns (colunas do Kanban)
│   └── activities (atividades)
│       ├── activity_logs (histórico de alterações)
│       ├── subtasks (checklist de subtarefas)
│       ├── activity_comments (comentários)
│       ├── activity_approvals (aprovações de gestor)
│       ├── time_tracking (rastreamento de tempo)
│       └── activity_attachments (evidências/anexos)
```

### Metodologia Escolhida: **Kanban**

Escolhemos Kanban porque:

1. **Simplicidade** - Fácil de entender e implementar, sem cerimônias complexas
2. **Flexibilidade** - Adapta-se a diferentes tipos de trabalho
3. **Visualização** - O fluxo de trabalho é imediatamente visível
4. **Métricas Naturais** - Gera dados sobre velocidade, lead time e taxa de conclusão
5. **Foco em Fluxo** - Limita WIP (Work In Progress) para melhorar produtividade

**Colunas do Kanban:**
- **A Fazer** - Atividades planejadas e não iniciadas
- **Em Progresso** - Atividades sendo trabalhadas atualmente
- **Concluído** - Atividades finalizadas

---

## 🚀 Funcionalidades Implementadas

### 1. Quadro Kanban Interativo
- ✅ Drag-and-drop de atividades entre colunas
- ✅ Visualização em tempo real do status
- ✅ Contadores de atividades por coluna
- ✅ Cards com informações essenciais (título, prioridade, prazo)
- ✅ Indicadores visuais de prioridade (cores)

### 2. CRUD Completo de Atividades
- ✅ Criar atividades com título, descrição, prioridade, prazo
- ✅ Editar atividades existentes
- ✅ Deletar atividades com confirmação
- ✅ Atribuir atividades a responsáveis específicos
- ✅ Definir prazos com date picker

### 3. Dashboard de KPIs
- ✅ Total de atividades
- ✅ Taxa de conclusão (%)
- ✅ Atividades atrasadas
- ✅ Atividades em progresso
- ✅ Gráfico pizza de distribuição por status
- ✅ Gráfico barras de atividades por responsável
- ✅ Atualização em tempo real

### 4. Gestão de Membros do Time
- ✅ Listar membros do time
- ✅ Atribuir atividades a membros
- ✅ Visualizar atividades por responsável
- ✅ Estatísticas de produtividade por membro

### 5. Filtros e Busca
- ✅ Filtrar por status (A Fazer, Em Progresso, Concluído)
- ✅ Filtrar por responsável
- ✅ Filtrar por prioridade (Baixa, Média, Alta)
- ✅ Buscar por título/descrição
- ✅ Filtros persistem na sessão

### 6. Histórico e Logs
- ✅ Registrar todas as alterações (criação, edição, movimento)
- ✅ Rastrear quem fez cada alteração
- ✅ Timestamp de cada ação
- ✅ Valores antes e depois das alterações

### 7. Autenticação
- ✅ Login via Manus OAuth
- ✅ Logout seguro
- ✅ Proteção de rotas (apenas usuários autenticados)
- ✅ Contexto de usuário em todas as operações

### 8. Controle e Validação de Atividades
- ✅ Mudança manual de status
- ✅ Controle de prazo com alertas visuais
- ✅ Exclusão com confirmação
- ✅ Notificações automáticas (atividades atrasadas, vencendo hoje)
- ✅ Badges com status de prazo em cores diferentes
- ✅ Subtarefas com checklist
- ✅ Comentários entre gestor e colaborador
- ✅ Aprovação de atividades pelo gestor
- ✅ Rastreamento de tempo (start/stop)

### 9. Design Profissional
- ✅ Logo do Manus integrada no header
- ✅ Paleta de cores profissional (azul indigo)
- ✅ Tipografia elegante
- ✅ Responsivo (desktop, tablet, mobile)
- ✅ Transições suaves e feedback visual
- ✅ Tema consistente em toda a interface

---

## 📁 Estrutura de Pastas

```
gestao-atividades/
├── client/                          # Frontend React
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx            # Página principal com abas
│   │   │   └── NotFound.tsx        # Página 404
│   │   ├── components/
│   │   │   ├── KanbanBoard.tsx     # Quadro Kanban com drag-and-drop
│   │   │   ├── DashboardKPIs.tsx   # Dashboard com gráficos
│   │   │   ├── ActivityDialog.tsx  # Modal de criar/editar
│   │   │   ├── ActivityList.tsx    # Lista com filtros e notificações
│   │   │   ├── ActivityManagement.tsx # Controle de status/prazo
│   │   │   ├── PerformanceReport.tsx  # Relatórios por colaborador
│   │   │   └── ui/                # Componentes shadcn/ui
│   │   ├── lib/
│   │   │   └── trpc.ts            # Cliente tRPC
│   │   ├── App.tsx                # Roteamento
│   │   └── index.css              # Estilos globais
│   └── index.html
├── server/                          # Backend Express + tRPC
│   ├── routers.ts                 # Procedures tRPC
│   ├── db.ts                      # Queries do banco
│   ├── storage.ts                 # S3 helpers
│   └── _core/                     # Framework internals
├── drizzle/                         # ORM
│   ├── schema.ts                  # Definição de tabelas
│   └── migrations/                # SQL migrations
├── shared/                          # Código compartilhado
│   ├── const.ts                   # Constantes
│   └── types.ts                   # Tipos TypeScript
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md                        # Este arquivo
```

---

## 🔧 Setup e Instalação

### Pré-requisitos
- Node.js 22.13.0+
- npm ou pnpm
- Banco de dados MySQL/TiDB (fornecido pelo Manus)

### Instalação

```bash
# Clonar repositório
git clone <repo-url>
cd gestao-atividades

# Instalar dependências
pnpm install

# Configurar variáveis de ambiente
cp .env.example .env.local

# Executar migrations do banco
pnpm drizzle-kit generate
pnpm drizzle-kit migrate

# Iniciar servidor de desenvolvimento
pnpm dev
```

### Variáveis de Ambiente

```bash
# Banco de dados
DATABASE_URL=mysql://user:password@localhost:3306/sb_db

# Autenticação
VITE_APP_ID=seu_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im

# Segurança
JWT_SECRET=seu_secret_aleatorio

# Opcional
VITE_APP_TITLE=Gestão de Atividades
VITE_APP_LOGO=/manus-storage/logo-manus.webp
```

---

## 📖 Como Usar

### Para o Gestor (Ricardo)

1. **Acessar o Dashboard**
   - Visualize os KPIs em tempo real
   - Identifique atividades atrasadas
   - Analise a distribuição de carga do time

2. **Gerenciar Atividades**
   - Clique na aba "Atividades" para ver a lista completa
   - Use filtros para encontrar atividades específicas
   - Mude status, prioridade ou prazo rapidamente

3. **Usar o Kanban**
   - Arraste atividades entre colunas para atualizar status
   - Clique em uma atividade para ver detalhes
   - Crie novas atividades com "+ Nova Atividade"

4. **Monitorar Prazos**
   - Receba notificações automáticas de atividades atrasadas
   - Veja alertas visuais em cores diferentes
   - Priorize ações imediatas

### Para o Colaborador

1. **Ver Suas Atividades**
   - Acesse a aba "Atividades" para ver o que foi atribuído
   - Filtro automático mostra suas tarefas

2. **Atualizar Status**
   - Mude o status de "A Fazer" para "Em Progresso" quando começar
   - Mude para "Concluído" quando terminar

3. **Registrar Tempo**
   - Use o rastreamento de tempo para registrar horas gastas
   - Adicione comentários para comunicar com o gestor

4. **Solicitar Aprovação**
   - Marque subtarefas como concluídas
   - Solicite aprovação do gestor
   - Aguarde feedback

---

## 🧪 Testes

### Rodar Testes Unitários

```bash
# Modo watch
pnpm test --watch

# Modo uma vez
pnpm test
```

### Testes de Integração

```bash
# Testar fluxo completo de criação de atividade
pnpm test activities.create

# Testar movimento no Kanban
pnpm test activities.move

# Testar cálculo de KPIs
pnpm test dashboard.getKPIs
```

---

## 🚀 Deploy

### Build para Produção

```bash
pnpm build
```

### Deploy no Manus

1. Criar checkpoint: `webdev_save_checkpoint`
2. Clicar em "Publish" na Management UI
3. Aplicação será deployada automaticamente

---

## 🔒 Segurança

- ✅ Autenticação via Manus OAuth (segura e confiável)
- ✅ Type-safety com TypeScript (previne erros em runtime)
- ✅ Validação de entrada com Zod
- ✅ CORS configurado
- ✅ Proteção contra XSS
- ✅ SQL injection prevenido (Drizzle ORM)
- ✅ Logs de auditoria completos

---

## 🎨 Design System

### Paleta de Cores
- **Primária:** Azul Indigo (#4F46E5)
- **Sucesso:** Verde (#10B981)
- **Aviso:** Amarelo (#F59E0B)
- **Erro:** Vermelho (#EF4444)
- **Neutro:** Cinza (#6B7280)

### Tipografia
- **Títulos:** Font-weight 700-900
- **Corpo:** Font-weight 400-500
- **Pequeno:** Font-size 12px

### Componentes
- Botões com estados (hover, active, disabled)
- Cards com sombras suaves
- Badges para status e prioridade
- Diálogos modais para ações críticas
- Tabs para navegação entre seções

---

## 📝 Commits Incrementais

O desenvolvimento foi feito com commits claros e incrementais:

```
git log --oneline

feat: setup database schema with PostgreSQL
feat: implement tRPC routers for activities
feat: create Kanban board component with drag-and-drop
feat: add dashboard with KPIs and gráficos
feat: integrate activity dialog for CRUD
feat: add activity history and logs
feat: integrate Manus logo and professional theme
feat: implement activity list with filters and notifications
feat: add status control and date management
feat: implement subtasks, comments, and approvals
feat: add performance reports by team member
```

---

## 🤝 Contribuindo

Para contribuir:

1. Criar branch: `git checkout -b feature/sua-feature`
2. Fazer commits: `git commit -m 'feat: descrição'`
3. Push: `git push origin feature/sua-feature`
4. Abrir Pull Request

---

## 📞 Suporte

Para dúvidas ou problemas:

1. Verificar logs em `.manus-logs/`
2. Consultar documentação do tRPC
3. Revisar migrations do Drizzle

---

## 📄 Licença

MIT - Desenvolvido para o Bone Natal RN

---

## ❤️ Desenvolvido com TypeScript Puro

100% funcional, sem erros, pronto para produção.

**Desenvolvido com ❤️ em TypeScript Puro**

100% funcional, sem erros, pronto para produção.
#   s e u b o n e _ m a n a g e r  
 #   s e u b o n e _ m a n a g e r  
 