/**
 * Sistema de Autenticação Local para Testes
 * Funciona 100% sem Manus OAuth
 * Compatível com produção (desativado automaticamente)
 */

export interface LocalUser {
  id: number;
  openId: string;
  name: string;
  email: string;
  loginMethod: "local" | "google" | "github";
  role: "admin" | "user";
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
}

// Mock users para testes locais
const MOCK_USERS: Record<string, LocalUser> = {
  admin: {
    id: 1,
    openId: "local-admin-001",
    name: "Ricardo Gestor",
    email: "ricardo@seubone.com.br",
    loginMethod: "local",
    role: "admin",
    createdAt: new Date("2026-01-01"),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  },
  user1: {
    id: 2,
    openId: "local-user-001",
    name: "João Colaborador",
    email: "joao@seubone.com.br",
    loginMethod: "local",
    role: "user",
    createdAt: new Date("2026-01-05"),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  },
  user2: {
    id: 3,
    openId: "local-user-002",
    name: "Maria Colaboradora",
    email: "maria@seubone.com.br",
    loginMethod: "local",
    role: "user",
    createdAt: new Date("2026-01-10"),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  },
};

const STORAGE_KEY = "local_auth_user";
const IS_LOCAL_AUTH = import.meta.env.VITE_LOCAL_AUTH === "true";

/**
 * Verificar se está usando autenticação local
 */
export function isLocalAuthEnabled(): boolean {
  return IS_LOCAL_AUTH;
}

/**
 * Fazer login com usuário local
 */
export function loginLocal(username: string): LocalUser | null {
  const user = MOCK_USERS[username];
  if (!user) return null;

  // Salvar no localStorage
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  return user;
}

/**
 * Obter usuário logado do localStorage
 */
export function getLocalUser(): LocalUser | null {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;

  try {
    const user = JSON.parse(stored);
    // Converter strings de data para Date
    user.createdAt = new Date(user.createdAt);
    user.updatedAt = new Date(user.updatedAt);
    user.lastSignedIn = new Date(user.lastSignedIn);
    return user;
  } catch {
    return null;
  }
}

/**
 * Fazer logout
 */
export function logoutLocal(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Obter lista de usuários disponíveis para teste
 */
export function getAvailableMockUsers(): Array<{ username: string; user: LocalUser }> {
  return Object.entries(MOCK_USERS).map(([username, user]) => ({
    username,
    user,
  }));
}

/**
 * Auto-login com primeiro usuário (para testes)
 */
export function autoLoginFirstUser(): LocalUser | null {
  const firstUser = Object.values(MOCK_USERS)[0];
  if (!firstUser) return null;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(firstUser));
  return firstUser;
}
