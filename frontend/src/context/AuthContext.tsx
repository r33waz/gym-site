import { useQueryClient } from "@tanstack/react-query";
import { authKeys, useGetMe } from "@/core/public/auth/service";
import type { AuthContextType } from "@/shared/types";
import { createContext, useContext, useState, useEffect } from "react";
import { checkSystemSignal, subscribeToSystemSignal } from "@/utils/session";

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [hasSessionSignal, setHasSessionSignal] = useState(false);
  const [isClientHydrated, setIsClientHydrated] = useState(false);

  useEffect(() => {
    const sync = () => setHasSessionSignal(checkSystemSignal());

    sync();
    setIsClientHydrated(true);

    return subscribeToSystemSignal(sync);
  }, []);

  // When the flag disappears (logout in any tab, 401, etc.), drop the cached
  // user so a stale session is never shown.
  useEffect(() => {
    if (isClientHydrated && !hasSessionSignal) {
      queryClient.removeQueries({ queryKey: authKeys.all });
    }
  }, [hasSessionSignal, isClientHydrated, queryClient]);

  const {
    data: user,
    isLoading,
    refetch,
  } = useGetMe({
    enabled: isClientHydrated && hasSessionSignal,
  });

  const value: AuthContextType = {
    user: hasSessionSignal ? (user ?? null) : null,
    isLoading: !isClientHydrated ? true : hasSessionSignal ? isLoading : false,
    isAuthenticated: hasSessionSignal && !!user,
    refetchUser: refetch,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}


export function useAuth (){
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}