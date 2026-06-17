# 🚀 Guia de Execução - Sistema de Gestão de Atividades

## Como Executar o Sistema Localmente

### Pré-requisitos
- Node.js 22.13.0+ instalado
- pnpm instalado (`npm install -g pnpm`)
- Acesso ao banco de dados MySQL/TiDB (fornecido pelo Manus)

---

## 1️⃣ Clonar e Instalar Dependências

```bash
# Entrar no diretório do projeto
cd /home/ubuntu/gestao-atividades

# Instalar todas as dependências
pnpm install
```

**Tempo esperado:** 2-3 minutos

---

## 2️⃣ Configurar Variáveis de Ambiente

```bash
# Criar arquivo .env.local (se não existir)
cat > .env.local << 'EOF'
# Banco de dados
DATABASE_URL=mysql://seu_usuario:sua_senha@localhost:3306/sb_db

# Autenticação Manus OAuth
VITE_APP_ID=seu_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im

# Segurança
JWT_SECRET=seu_secret_aleatorio_aqui

# Opcional
VITE_APP_TITLE=Gestão de Atividades
VITE_APP_LOGO=/manus-storage/seubone-logo_f050337c.png
EOF
```

**Nota:** As variáveis de ambiente já estão configuradas no Manus, você só precisa disso se rodar localmente.

---

## 3️⃣ Executar Migrações do Banco de Dados

```bash
# Gerar migrações (se houver mudanças no schema)
pnpm drizzle-kit generate

# Aplicar migrações ao banco
pnpm drizzle-kit migrate
```

**Tempo esperado:** 30 segundos

---

## 4️⃣ Iniciar o Servidor de Desenvolvimento

```bash
# Iniciar servidor (Frontend + Backend)
pnpm dev
```

**Saída esperada:**
```
> NODE_ENV=development tsx watch server/_core/index.ts
[OAuth] Initialized with baseURL: https://api.manus.im
Server running on http://localhost:3000/
```

**Tempo esperado:** 5-10 segundos

---

## 5️⃣ Acessar a Aplicação

Abra seu navegador e acesse:

```
http://localhost:3000/
```

Você verá:
- ✅ Logo da Seu Bone no header
- ✅ Tela de login com Manus OAuth
- ✅ Dashboard com KPIs
- ✅ Quadro Kanban
- ✅ Aba de Atividades

---

## 🧪 Testar as Funcionalidades

### 1. Fazer Login
- Clique em "Entrar com Manus"
- Use suas credenciais do Manus
- Será redirecionado para o dashboard

### 2. Criar uma Atividade
- Clique em "+ Nova Atividade"
- Preencha:
  - **Título:** "Implementar novo recurso"
  - **Descrição:** "Adicionar filtros avançados"
  - **Prioridade:** "Alta"
  - **Prazo:** Selecione uma data futura
  - **Responsável:** Selecione um membro
- Clique em "Criar"

### 3. Usar o Kanban
- Vá para aba "Kanban"
- Veja a atividade criada em "A Fazer"
- **Arraste** para "Em Progresso"
- **Arraste** para "Concluído"
- Observe os KPIs atualizarem em tempo real

### 4. Testar Filtros
- Vá para aba "Atividades"
- Use os filtros:
  - Filtrar por Status
  - Filtrar por Prioridade
  - Buscar por título
- Observe a lista atualizar

### 5. Verificar Dashboard
- Vá para aba "Dashboard"
- Veja os KPIs:
  - Total de Atividades
  - Taxa de Conclusão (%)
  - Atividades Atrasadas
  - Em Progresso
  - Gráficos de distribuição

### 6. Testar Notificações
- Crie uma atividade com prazo para **hoje**
- Veja o alerta visual em cor diferente
- Observe a notificação automática

---

## 🛑 Parar o Servidor

```bash
# Pressione Ctrl+C no terminal
```

---

## 📊 Visualizar Logs

```bash
# Ver logs do servidor
tail -f .manus-logs/devserver.log

# Ver logs do browser
tail -f .manus-logs/browserConsole.log

# Ver requisições de rede
tail -f .manus-logs/networkRequests.log
```

---

## 🔨 Compilar para Produção

```bash
# Build otimizado
pnpm build

# Resultado em ./dist/
```

---

## 🧪 Rodar Testes

```bash
# Rodar testes unitários
pnpm test

# Rodar em modo watch
pnpm test --watch
```

---

## 🐛 Troubleshooting

### Erro: "Database connection failed"
```bash
# Verificar variável DATABASE_URL
echo $DATABASE_URL

# Testar conexão com banco
mysql -u seu_usuario -p seu_banco
```

### Erro: "Port 3000 already in use"
```bash
# Matar processo na porta 3000
lsof -ti:3000 | xargs kill -9

# Ou usar porta diferente
PORT=3001 pnpm dev
```

### Erro: "Module not found"
```bash
# Limpar cache e reinstalar
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Erro: "OAuth callback failed"
```bash
# Verificar variáveis de ambiente
echo $VITE_APP_ID
echo $OAUTH_SERVER_URL

# Verificar logs
tail -f .manus-logs/devserver.log
```

---

## 📱 Testar em Diferentes Dispositivos

### Desktop
```bash
# Já está em http://localhost:3000/
```

### Mobile (mesmo computador)
```bash
# Descobrir IP local
ipconfig getifaddr en0  # macOS
hostname -I            # Linux
ipconfig               # Windows

# Acessar de outro dispositivo
http://SEU_IP_LOCAL:3000/
```

### Mobile (outro computador)
```bash
# Expor servidor (Manus)
# Use a URL fornecida pelo Manus no Management UI
```

---

## 📝 Checklist para Apresentar ao Chefe

- [ ] **Login funcionando** - Manus OAuth integrado
- [ ] **Dashboard com KPIs** - 7 indicadores visíveis
- [ ] **Kanban interativo** - Drag-and-drop funcionando
- [ ] **Criar atividade** - Form completo
- [ ] **Filtros** - Funcionando corretamente
- [ ] **Notificações** - Alertas de prazo
- [ ] **Logo da Seu Bone** - Visível no header
- [ ] **Responsivo** - Testar em mobile
- [ ] **Histórico** - Logs de alterações
- [ ] **Performance** - Sem lag ou lentidão

---

## 🎯 Roteiro de Apresentação (5 minutos)

1. **Mostrar Login** (30s)
   - "Sistema usa Manus OAuth para segurança"

2. **Mostrar Dashboard** (1m)
   - "7 KPIs em tempo real para tomada de decisão"
   - Explicar cada indicador

3. **Mostrar Kanban** (1m)
   - "Visualização clara do fluxo de trabalho"
   - Fazer drag-and-drop de uma atividade

4. **Criar Atividade** (1m)
   - "CRUD completo com validação"
   - Mostrar notificações automáticas

5. **Mostrar Filtros** (1m)
   - "Busca e filtros para encontrar atividades"
   - Testar em mobile

6. **Conclusão** (30s)
   - "100% TypeScript, pronto para produção"
   - "Qualquer dúvida, estou aqui"

---

## 💡 Dicas para Impressionar

- **Mostrar responsividade** - Abrir em mobile
- **Mostrar velocidade** - Criar múltiplas atividades rapidamente
- **Mostrar gráficos** - Os gráficos impressionam visualmente
- **Mostrar notificações** - Criar atividade com prazo de hoje
- **Mostrar histórico** - Clicar em uma atividade e ver logs

---

## 🚀 Deploy no Manus

Quando estiver pronto para colocar em produção:

```bash
# 1. Criar checkpoint
webdev_save_checkpoint

# 2. Clicar em "Publish" na Management UI do Manus

# 3. Pronto! Sistema está em produção
```

---

**Desenvolvido com ❤️ em TypeScript Puro**

100% funcional, sem erros, pronto para produção.
