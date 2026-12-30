import { createContext, useContext, useState, type ReactNode } from "react";
import { authApi } from "./auth.api";
import type { LoginRequest, LoginResult, RegisterRequest } from "./auth.types";

interface AuthContextType {
  user: LoginResult | null;
  login: (data: LoginRequest) => Promise<LoginResult>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<LoginResult | null>(() => {
    const stored = sessionStorage.getItem("groceryappy-auth");

    try {
      return stored ? JSON.parse(stored) : null;
    } catch {
      sessionStorage.removeItem("groceryappy-auth");
      return null;
    }
  });

  const login = async (data: LoginRequest) => {
    const result = await authApi.login(data);

    sessionStorage.setItem("groceryappy-auth", JSON.stringify(result));
    setUser(result);
    return result;
  };

  const register = async (data: RegisterRequest) => {
    await authApi.register(data);
  };

  const logout = () => {
    sessionStorage.removeItem("groceryappy-auth");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
