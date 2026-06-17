# Autenticação Local - Guia Completo

## 🎯 Objetivo

Este guia explica como usar o sistema de autenticação local para testar o projeto **100% funcionalmente no VS Code** sem depender do Manus OAuth.

---

## 🚀 Início Rápido

### 1. Criar arquivo `.env.local`

```bash
# No diretório raiz do projeto
cp .env.local.example .env.local
```

### 2. Editar `.env.local`

```env
VITE_LOCAL_AUTH=true
```

### 3. Iniciar o servidor

```bash
# Windows (PowerShell)
pnpm dev

# macOS/Linux
pnpm dev
```

### 4. Abrir no navegador

```
http://localhost:3000
```

### 5. Fazer login

- Clique em **"Fazer Login (Modo Teste)"**
- Selecione um usuário para teste
- Clique em **"Entrar como [Nome do Usuário]"**

---

## 👥 Usuários Disponíveis

### 1. **Ricardo Gestor** (Admin)
- **Username:** `admin`
- **Email:** `ricardo@seubone.com.br`
- **Função:** Gerenciar todas as atividades, visualizar KPIs, criar/editar/deletar
- **Use para:** Testar funcionalidades de administrador

### 2. **João Colaborador** (User)
- **Username:** `user1`
- **Email:** `joao@seubone.com.br`
- **Função:** Executar e reportar atividades
- **Use para:** Testar experiência do colaborador

### 3. **Maria Colaboradora** (User)
- **Username:** `user2`
- **Email:** `maria@seubone.com.br`
- **Função:** Executar e reportar atividades
- **Use para:** Testar múltiplos usuários

---

## 📋 Funcionalidades Disponíveis

### Dashboard
- ✅ 7 KPIs em tempo real
- ✅ Gráficos de distribuição
- ✅ Métricas de desempenho

### Kanban
- ✅ Quadro com 3 colunas (A Fazer, Em Progresso, Concluído)
- ✅ Drag-and-drop entre colunas
- ✅ Criar nova atividade
- ✅ Editar atividade
- ✅ Deletar atividade

### Atividades
- ✅ Lista completa de atividades
- ✅ Filtros por status e prioridade
- ✅ Busca por título
- ✅ Alertas de prazo
- ✅ Notificações automáticas

### Gerenciamento
- ✅ Criar atividade
- ✅ Editar título, descrição, prioridade
- ✅ Mudar status
- ✅ Definir prazo
- ✅ Atribuir responsável
- ✅ Deletar atividade

---

## 🔄 Fluxo de Teste Recomendado

### 1. Teste como Admin (Ricardo)

```bash
# Login como admin
# Acesse: http://localhost:3000/login
# Selecione: Ricardo Gestor
# Clique: Entrar como Ricardo Gestor
```

**Teste as funcionalidades:**
- Dashboard: Visualize os 7 KPIs
- Kanban: Crie uma nova atividade
- Atividades: Veja a lista completa
- Edite uma atividade
- Mude o status no Kanban
- Delete uma atividade

### 2. Teste como Colaborador (João)

```bash
# Faça logout (clique em "Sair")
# Volte para: http://localhost:3000/login
# Selecione: João Colaborador
# Clique: Entrar como João Colaborador
```

**Teste a experiência do colaborador:**
- Dashboard: Veja os KPIs
- Kanban: Arraste atividades
- Atividades: Veja suas atividades atribuídas

### 3. Teste Múltiplos Usuários

```bash
# Repita o processo com Maria Colaboradora
# Teste a interação entre usuários
```

---

## 🔧 Configuração Técnica

### Arquivo de Autenticação Local

**Localização:** `client/src/lib/localAuth.ts`

**Funções principais:**

```typescript
// Verificar se local auth está ativado
isLocalAuthEnabled(): boolean

// Fazer login com usuário local
loginLocal(username: string): LocalUser | null

// Obter usuário logado
getLocalUser(): LocalUser | null

// Fazer logout
logoutLocal(): void

// Obter lista de usuários disponíveis
getAvailableMockUsers(): Array<{ username: string; user: LocalUser }>

// Auto-login (para testes)
autoLoginFirstUser(): LocalUser | null
```

### Hook de Autenticação

**Localização:** `client/src/_core/hooks/useAuth.ts`

**Mudanças:**
- Detecta automaticamente se `VITE_LOCAL_AUTH=true`
- Se local auth está ativado, usa `localAuth.ts`
- Se não, usa Manus OAuth normalmente
- Compatível 100% com produção

### Página de Login Local

**Localização:** `client/src/pages/LocalLogin.tsx`

**Funcionalidades:**
- Seleção visual de usuário
- Indicador de função (Gestor/Colaborador)
- Dica sobre modo de teste

---

## 🌍 Alternância Entre Modos

### Modo Local (Testes no VS Code)

```env
VITE_LOCAL_AUTH=true
```

**Benefícios:**
- ✅ Sem dependência do Manus OAuth
- ✅ Teste offline
- ✅ Múltiplos usuários facilmente
- ✅ Desenvolvimento mais rápido

### Modo Manus OAuth (Produção)

```env
VITE_LOCAL_AUTH=false
```

**Benefícios:**
- ✅ Autenticação real
- ✅ Segurança de produção
- ✅ Integração com Manus
- ✅ Usuários reais

---

## 📊 Dados de Teste

### Atividades Pré-criadas

Ao fazer login, o sistema já tem atividades de exemplo:
- Atividades em diferentes status
- Diferentes prioridades
- Diferentes prazos
- Diferentes responsáveis

### Criar Novas Atividades

1. Clique em **"+ Nova Atividade"**
2. Preencha os dados:
   - **Título:** Nome da atividade
   - **Descrição:** Detalhes
   - **Prioridade:** Baixa, Média, Alta
   - **Status:** A Fazer, Em Progresso, Concluído
   - **Responsável:** Selecione um usuário
   - **Prazo:** Data de vencimento
3. Clique em **"Salvar"**

---

## 🐛 Troubleshooting

### Problema: "Não consigo fazer login"

**Solução:**
1. Verifique se `VITE_LOCAL_AUTH=true` em `.env.local`
2. Reinicie o servidor: `pnpm dev`
3. Limpe o cache do navegador: `Ctrl+Shift+Delete`
4. Tente novamente

### Problema: "Usuário não aparece na lista"

**Solução:**
1. Verifique se está na página `/login`
2. Recarregue a página: `F5`
3. Verifique o console do navegador: `F12`

### Problema: "Dados desaparecem ao fazer logout"

**Solução (esperado):**
- Dados locais são armazenados em `localStorage`
- Ao fazer logout, `localStorage` é limpo
- Ao fazer login novamente, dados voltam
- Para persistência real, use banco de dados

### Problema: "Erro de tipo TypeScript"

**Solução:**
1. Verifique se `localAuth.ts` está em `client/src/lib/`
2. Verifique se `useAuth.ts` foi atualizado
3. Reinicie o servidor: `pnpm dev`
4. Limpe cache: `rm -rf node_modules/.vite`

---

## 🔐 Segurança

### Modo Local (Testes)
- ⚠️ **Não é seguro para produção**
- ⚠️ Senhas não são verificadas
- ⚠️ Apenas para desenvolvimento
- ✅ Dados armazenados em `localStorage` (local)

### Modo Manus OAuth (Produção)
- ✅ Autenticação segura
- ✅ Tokens JWT
- ✅ Cookies seguros
- ✅ Pronto para produção

---

## 📝 Notas Importantes

1. **Autenticação Local é apenas para testes**
   - Nunca use em produção
   - Sempre use `VITE_LOCAL_AUTH=false` em produção

2. **Dados são locais**
   - Armazenados em `localStorage`
   - Não sincronizam com servidor
   - Limpos ao fazer logout

3. **Compatibilidade**
   - Funciona em Windows, macOS, Linux
   - Funciona em Chrome, Firefox, Safari, Edge
   - Funciona offline

4. **Desenvolvimento**
   - Ideal para testes rápidos
   - Ideal para demonstrações
   - Ideal para review do sênior

---

## 🎓 Para o Seu Sênior

Quando apresentar o projeto para review:

1. **Mostre o modo local funcionando:**
   ```bash
   VITE_LOCAL_AUTH=true pnpm dev
   ```

2. **Teste as funcionalidades:**
   - Dashboard com KPIs
   - Kanban com drag-and-drop
   - CRUD de atividades
   - Filtros e busca
   - Múltiplos usuários

3. **Explique a arquitetura:**
   - `localAuth.ts`: Sistema de autenticação local
   - `useAuth.ts`: Hook que detecta modo local
   - `LocalLogin.tsx`: Página de seleção de usuário
   - Compatibilidade com Manus OAuth

4. **Mostre o código:**
   - 100% TypeScript
   - Type-safe
   - Bem estruturado
   - Fácil de manter

---

## 📚 Arquivos Relacionados

- `client/src/lib/localAuth.ts` - Sistema de autenticação local
- `client/src/_core/hooks/useAuth.ts` - Hook de autenticação
- `client/src/pages/LocalLogin.tsx` - Página de login local
- `client/src/App.tsx` - Roteamento com suporte a local auth
- `.env.local.example` - Exemplo de configuração
- `README.LOCAL-AUTH.md` - Este arquivo

---

## ✅ Checklist de Teste

- [ ] Fazer login como admin
- [ ] Visualizar dashboard com KPIs
- [ ] Criar nova atividade
- [ ] Editar atividade
- [ ] Deletar atividade
- [ ] Arrastar atividade no Kanban
- [ ] Filtrar atividades
- [ ] Buscar atividade
- [ ] Fazer logout
- [ ] Fazer login como colaborador
- [ ] Testar com múltiplos usuários
- [ ] Verificar alertas de prazo
- [ ] Verificar notificações

---

## 🚀 Próximos Passos

1. **Teste localmente:**
   ```bash
   VITE_LOCAL_AUTH=true pnpm dev
   ```

2. **Mostre para o sênior:**
   - Funcionalidades completas
   - Código bem estruturado
   - Arquitetura escalável

3. **Deploy em produção:**
   - Configure `VITE_LOCAL_AUTH=false`
   - Use Manus OAuth
   - Teste em staging
   - Deploy para produção

---

## 💬 Suporte

Se tiver dúvidas ou problemas:

1. Verifique o console do navegador: `F12`
2. Verifique os logs do servidor: `npm run dev`
3. Verifique o arquivo `.env.local`
4. Reinicie o servidor: `pnpm dev`

---

**Desenvolvido com ❤️ para Seu Bone - Bonés Personalizados**
