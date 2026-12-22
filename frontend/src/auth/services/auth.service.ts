import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

import { api } from "@/services/api";

const TOKEN_KEY = "trovia_token";

async function saveToken(
  token: string
): Promise<void> {
  if (Platform.OS === "web") {
    localStorage.setItem(
      TOKEN_KEY,
      token
    );

    return;
  }

  await SecureStore.setItemAsync(
    TOKEN_KEY,
    token
  );
}

async function removeToken(): Promise<void> {
  if (Platform.OS === "web") {
    localStorage.removeItem(
      TOKEN_KEY
    );

    return;
  }

  await SecureStore.deleteItemAsync(
    TOKEN_KEY
  );
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  name: string;
  email: string;
  password: string;
}

export interface ActualizarPerfilDto {
  name: string;
  telefono?: string | null;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  telefono: string | null;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: AuthUser;
}

export interface UpdateTelefonoResponse {
  success: boolean;
  message: string;
  user: AuthUser;
}

export interface UpdatePerfilResponse {
  success: boolean;
  message: string;
  user: AuthUser;
}

export interface DeleteAccountResponse {
  success: boolean;
  message: string;
  deleted_at?: string;
}

class AuthService {
  async login(
    credentials: LoginDto
  ): Promise<AuthResponse> {
    const response =
      await api.post<AuthResponse>(
        "/auth/login",
        credentials
      );

    if (response.token) {
      await saveToken(
        response.token
      );
    }

    return response;
  }

  async register(
    data: RegisterDto
  ): Promise<AuthResponse> {
    const response =
      await api.post<AuthResponse>(
        "/auth/register",
        data
      );

    if (response.token) {
      await saveToken(
        response.token
      );
    }

    return response;
  }

  async logout(): Promise<void> {
    await removeToken();
  }

  async me(): Promise<AuthUser | null> {
    try {
      return await api.get<AuthUser>(
        "/auth/me"
      );
    } catch {
      return null;
    }
  }

  async actualizarTelefono(
    telefono: string
  ): Promise<UpdateTelefonoResponse> {
    return api.put<UpdateTelefonoResponse>(
      "/auth/telefono",
      {
        telefono,
      }
    );
  }

  async actualizarPerfil(
    data: ActualizarPerfilDto
  ): Promise<UpdatePerfilResponse> {
    return api.put<UpdatePerfilResponse>(
      "/auth/perfil",
      data
    );
  }

  /*
   * =====================================================
   * ELIMINAR CUENTA
   * =====================================================
   */

  async eliminarCuenta(
    passwordActual: string
  ): Promise<DeleteAccountResponse> {
    const response =
      await api.delete<DeleteAccountResponse>(
        "/auth/account",
        {
          passwordActual,
        }
      );

    if (response.success) {
      await removeToken();
    }

    return response;
  }
}

export const authService =
  new AuthService();