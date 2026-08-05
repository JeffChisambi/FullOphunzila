import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getMe, clearToken, isLoggedIn, ApiUser, logout as apiLogout } from "@/lib/api";

interface AuthState {
  user:            ApiUser | null;
  setUser:         (u: ApiUser | null) => void;
  loading:         boolean;
  isAuthenticated: boolean;
  refreshUser:     () => Promise<void>;
  logout:          () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,    setUser]    = useState<ApiUser | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  const fetchUser = useCallback(async () => {
    setLoading(true);
    if (!isLoggedIn()) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await getMe();
      setUser(me);
    } catch {
      clearToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUser(); }, [fetchUser]);

  const logout = useCallback(async () => {
    setLoading(true);
    await apiLogout().catch(() => {}).finally(() => {
      clearToken();
      setUser(null);
      queryClient.clear();
      setLoading(false);
    });
  }, [queryClient]);

  return (
    <AuthContext.Provider value={{
      user,
      setUser,
      loading,
      isAuthenticated: !!user,
      refreshUser: fetchUser,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
