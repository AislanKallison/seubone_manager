import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { TRPCClientError } from "@trpc/client";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  isLocalAuthEnabled,
  getLocalUser,
  logoutLocal,
} from "@/lib/localAuth";

type UseAuthOptions = {
  redirectOnUnauthenticated?: boolean;
  redirectPath?: string;
};

export function useAuth(options?: UseAuthOptions) {
  const { redirectOnUnauthenticated = false, redirectPath = getLoginUrl() } =
    options ?? {};
  const utils = trpc.useUtils();

  // Estado para autenticação local
  const [localUser, setLocalUser] = useState(() => getLocalUser());
  const isLocalAuth = isLocalAuthEnabled();

  // Query de autenticação (desativada se usando local auth)
  const meQuery = trpc.auth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
    enabled: !isLocalAuth, // Desativar query se usando local auth
  });

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      utils.auth.me.setData(undefined, null);
    },
  });

  const logout = useCallback(async () => {
    try {
      if (isLocalAuth) {
        // Logout local
        logoutLocal();
        setLocalUser(null);
      } else {
        // Logout via Manus OAuth
        await logoutMutation.mutateAsync();
      }
    } catch (error: unknown) {
      if (
        error instanceof TRPCClientError &&
        error.data?.code === "UNAUTHORIZED"
      ) {
        return;
      }
      throw error;
    } finally {
      utils.auth.me.setData(undefined, null);
      await utils.auth.me.invalidate();
    }
  }, [logoutMutation, utils, isLocalAuth]);

  const state = useMemo(() => {
    // Usar usuário local se disponível, caso contrário usar do Manus
    const currentUser = isLocalAuth ? localUser : meQuery.data;

    localStorage.setItem(
      "manus-runtime-user-info",
      JSON.stringify(currentUser)
    );

    return {
      user: currentUser ?? null,
      loading: isLocalAuth ? false : meQuery.isLoading || logoutMutation.isPending,
      error: isLocalAuth ? null : meQuery.error ?? logoutMutation.error ?? null,
      isAuthenticated: Boolean(currentUser),
    };
  }, [
    isLocalAuth,
    localUser,
    meQuery.data,
    meQuery.error,
    meQuery.isLoading,
    logoutMutation.error,
    logoutMutation.isPending,
  ]);

  useEffect(() => {
    if (!redirectOnUnauthenticated) return;
    if (state.loading) return;
    if (state.user) return;
    if (typeof window === "undefined") return;
    if (window.location.pathname === redirectPath) return;

    window.location.href = redirectPath;
  }, [
    redirectOnUnauthenticated,
    redirectPath,
    state.loading,
    state.user,
  ]);

  return {
    ...state,
    refresh: () => {
      if (!isLocalAuth) {
        meQuery.refetch();
      }
    },
    logout,
    // Método para atualizar usuário local (útil para testes)
    setLocalUser: isLocalAuth ? setLocalUser : undefined,
  };
}
