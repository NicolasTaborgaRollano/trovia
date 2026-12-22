import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";

import {
  authService,
  ActualizarPerfilDto,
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

  actualizarTelefono: (
    telefono: string
  ) => Promise<boolean>;

  actualizarPerfil: (
    data: ActualizarPerfilDto
  ) => Promise<boolean>;

  eliminarCuenta: (
    passwordActual: string
  ) => Promise<void>;

  logout: () => Promise<void>;
}

const AuthContext =
  createContext<AuthContextType | null>(
    null
  );

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [
    user,
    setUser,
  ] = useState<AuthUser | null>(
    null
  );

  const [
    loading,
    setLoading,
  ] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      try {
        const currentUser =
          await authService.me();

        if (currentUser) {
          setUser(
            currentUser
          );
        }
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  /*
   * =====================================================
   * LOGIN
   * =====================================================
   */

  async function login(
    credentials: LoginDto
  ): Promise<boolean> {
    setLoading(true);

    try {
      const response =
        await authService.login(
          credentials
        );

      if (
        response.success &&
        response.user
      ) {
        setUser(
          response.user
        );

        return true;
      }

      return false;
    } finally {
      setLoading(false);
    }
  }

  /*
   * =====================================================
   * REGISTRO
   * =====================================================
   */

  async function register(
    data: RegisterDto
  ): Promise<boolean> {
    setLoading(true);

    try {
      const response =
        await authService.register(
          data
        );

      if (
        response.success &&
        response.user
      ) {
        setUser(
          response.user
        );

        return true;
      }

      return false;
    } finally {
      setLoading(false);
    }
  }

  /*
   * =====================================================
   * ACTUALIZAR TELÉFONO
   * =====================================================
   */

  async function actualizarTelefono(
    telefono: string
  ): Promise<boolean> {
    try {
      const response =
        await authService.actualizarTelefono(
          telefono
        );

      if (
        response.success &&
        response.user
      ) {
        setUser(
          response.user
        );

        return true;
      }

      return false;
    } catch (error) {
      console.error(
        "Error actualizando teléfono:",
        error
      );

      return false;
    }
  }

  /*
   * =====================================================
   * ACTUALIZAR PERFIL
   * =====================================================
   */

  async function actualizarPerfil(
    data: ActualizarPerfilDto
  ): Promise<boolean> {
    try {
      const response =
        await authService.actualizarPerfil(
          data
        );

      if (
        response.success &&
        response.user
      ) {
        setUser(
          response.user
        );

        return true;
      }

      return false;
    } catch (error) {
      console.error(
        "Error actualizando perfil:",
        error
      );

      return false;
    }
  }

  /*
   * =====================================================
   * ELIMINAR CUENTA
   * =====================================================
   *
   * El servicio envía la contraseña al backend.
   *
   * Si la operación falla, propaga el error para
   * mostrarlo en el modal de confirmación.
   *
   * Solo elimina el usuario del contexto cuando
   * el backend confirma la eliminación.
   * =====================================================
   */

  async function eliminarCuenta(
    passwordActual: string
  ): Promise<void> {
    const response =
      await authService.eliminarCuenta(
        passwordActual
      );

    if (!response.success) {
      throw new Error(
        response.message ||
          "No se pudo eliminar la cuenta."
      );
    }

    setUser(null);
  }

  /*
   * =====================================================
   * CERRAR SESIÓN
   * =====================================================
   */

  async function logout(): Promise<void> {
    await authService.logout();

    setUser(null);
  }

  /*
   * =====================================================
   * CONTEXTO
   * =====================================================
   */

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated:
        !!user,
      login,
      register,
      actualizarTelefono,
      actualizarPerfil,
      eliminarCuenta,
      logout,
    }),
    [
      user,
      loading,
    ]
  );

  return (
    <AuthContext.Provider
      value={value}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth debe utilizarse dentro de un AuthProvider."
    );
  }

  return context;
}