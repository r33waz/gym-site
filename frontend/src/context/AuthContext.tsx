import { authKeys, useGetMe } from "@/core/public/auth/service";
import type { AuthContextType } from "@/shared/types";
import { useQuery } from "@tanstack/react-query";
import { createContext, useContext } from "react";

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Check if a session hint exists safely (preventing SSR issues)
  const hasSessionHint =
    typeof window !== "undefined" && !!localStorage.getItem("has_session");
  console.log("🚀 ~ AuthProvider ~ hasSessionHint:", hasSessionHint)

  // Only enable the query if the hint is present
  const {
    data: user,
    isLoading,
    refetch,
  } = useGetMe({
    enabled: hasSessionHint,
  });

  const value: AuthContextType = {
    user: user || null,
    isLoading: hasSessionHint ? isLoading : false, // Instantly false if no hint
    isAuthenticated: !!user,
    refetchUser: refetch,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}


export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
