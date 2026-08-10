import {
  createContext,
  useContext,
  useMemo,
  useState,
  ReactNode,
} from "react";

import {
  authService,
  AuthUser,
  LoginDto,
  RegisterDto,
} from "@/auth/services/auth.service";

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;

  login: (
    credentials: LoginDto
  ) => Promise<boolean>;

  register: (
    data: RegisterDto
  ) => Promise<boolean>;

  logout: () => Promise<void>;
}

const AuthContext =
  createContext<AuthContextType | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] =
    useState<AuthUser | null>(null);

  const [loading, setLoading] =
    useState(false);

  async function login(
    credentials: LoginDto
  ): Promise<boolean> {
    setLoading(true);

    try {
      const response =
        await authService.login(credentials);

      if (response.success && response.user) {
        setUser(response.user);
        return true;
      }

      return false;
    } finally {
      setLoading(false);
    }
  }

  async function register(
    data: RegisterDto
  ): Promise<boolean> {
    setLoading(true);

    try {
      const response =
        await authService.register(data);

      if (response.success && response.user) {
        setUser(response.user);
        return true;
      }

      return false;
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await authService.logout();
    setUser(null);
  }

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: !!user,
      login,
      register,
      logout,
    }),
    [user, loading]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth debe utilizarse dentro de un AuthProvider."
    );
  }

  return context;
}