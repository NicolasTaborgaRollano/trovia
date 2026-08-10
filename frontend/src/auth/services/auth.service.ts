export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  name: string;
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: AuthUser;
}

class AuthService {
  async login(
    credentials: LoginDto
  ): Promise<AuthResponse> {
    console.log("Login:", credentials);

    // TODO: Conectar con el backend.
    // Ejemplo:
    // return api.post("/auth/login", credentials);

    return {
      success: true,
      message: "Inicio de sesión exitoso.",
      token: "temporary-token",
      user: {
        id: "1",
        name: "Usuario Demo",
        email: credentials.email,
      },
    };
  }

  async register(
    data: RegisterDto
  ): Promise<AuthResponse> {
    console.log("Register:", data);

    // TODO: Conectar con el backend.
    // Ejemplo:
    // return api.post("/auth/register", data);

    return {
      success: true,
      message: "Registro exitoso.",
      token: "temporary-token",
      user: {
        id: "1",
        name: data.name,
        email: data.email,
      },
    };
  }

  async logout(): Promise<void> {
    console.log("Logout");

    // TODO:
    // - Eliminar token de SecureStore
    // - Limpiar estado del usuario
  }

  async me(): Promise<AuthUser | null> {
    console.log("Current user");

    // TODO:
    // Obtener usuario autenticado desde el backend.

    return null;
  }
}

export const authService = new AuthService();