"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "./api";

export interface CurrentUser {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  companyId: string;
  companyName: string;
  mustChangePassword: boolean;
  profilePictureUrl: string | null;
  permissions: string[];
  isAdmin: boolean;
}

interface AuthContextValue {
  user: CurrentUser | null;
  loading: boolean;
  login: (token: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchUser = useCallback(async () => {
    const token = typeof window !== "undefined" ? window.localStorage.getItem("dayflow_token") : null;
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get("/auth/me");
      setUser(res.data.data);
    } catch {
      window.localStorage.removeItem("dayflow_token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const login = useCallback(
    async (token: string) => {
      window.localStorage.setItem("dayflow_token", token);
      await fetchUser();
    },
    [fetchUser]
  );

  const logout = useCallback(() => {
    window.localStorage.removeItem("dayflow_token");
    setUser(null);
    router.push("/signin");
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser: fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
