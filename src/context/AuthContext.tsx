/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
import { apiAuth } from "@/lib/api";

export type UserRole = "admin" | "user";

interface AuthContextValue {
  email: string | null;
  role: UserRole | null;
  loading: boolean;
  login: (email: string, role: UserRole, token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const TOKEN_KEY = "authToken";
const EMAIL_KEY = "authEmail";
const ROLE_KEY = "authRole";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [email, setEmail] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  const login = (newEmail: string, newRole: UserRole, token: string) => {
    setEmail(newEmail);
    setRole(newRole);
    try {
      window.localStorage.setItem(TOKEN_KEY, token);
      window.localStorage.setItem(EMAIL_KEY, newEmail);
      window.localStorage.setItem(ROLE_KEY, newRole);
    } catch {
      // ignore
    }
  };

  const logout = () => {
    setEmail(null);
    setRole(null);
    try {
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(EMAIL_KEY);
      window.localStorage.removeItem(ROLE_KEY);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const token = window.localStorage.getItem(TOKEN_KEY);
    const storedEmail = window.localStorage.getItem(EMAIL_KEY);
    const storedRole = window.localStorage.getItem(ROLE_KEY);

    if (!token) {
      setLoading(false);
      return;
    }

    // Try to verify with server, but fall back to stored data if API fails
    apiAuth
      .me()
      .then((user) => {
        setEmail(user.email);
        setRole((user.role as UserRole) || "user");
      })
      .catch(() => {
        // API failed, but token exists - use stored data instead of logging out
        if (storedEmail && storedRole) {
          setEmail(storedEmail);
          setRole(storedRole as UserRole);
        } else {
          logout();
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <AuthContext.Provider value={{ email, role, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};
