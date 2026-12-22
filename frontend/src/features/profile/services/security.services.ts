import { api } from "@/services/api";

export interface CambiarPasswordDto {
  passwordActual: string;
  passwordNueva: string;
}

export interface CambiarPasswordResponse {
  success: boolean;
  message: string;

  user: {
    id: string;
    name: string;
    email: string;
    telefono: string | null;
  };
}

class SecurityService {
  async cambiarPassword(
    data: CambiarPasswordDto
  ): Promise<CambiarPasswordResponse> {
    return api.put<CambiarPasswordResponse>(
      "/auth/password",
      data
    );
  }
}

export const securityService =
  new SecurityService();