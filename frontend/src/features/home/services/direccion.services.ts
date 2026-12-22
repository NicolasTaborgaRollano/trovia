import { api } from "@/services/api";

export interface Direccion {
  id: string;
  usuario_id: string;
  nombre: string;
  direccion: string;
  referencia: string | null;
  latitud: string | null;
  longitud: string | null;
  principal: boolean;
  created_at: string;
  updated_at: string;
}

export interface DireccionesResponse {
  success: boolean;
  direcciones: Direccion[];
}

export interface DireccionResponse {
  success: boolean;
  message?: string;
  direccion: Direccion;
}

export interface CrearDireccionDto {
  nombre: string;
  direccion: string;
  referencia?: string | null;
  latitud?: number | null;
  longitud?: number | null;
  principal?: boolean;
}

class DireccionService {
  async getDirecciones(): Promise<Direccion[]> {
    const response =
      await api.get<DireccionesResponse>(
        "/direcciones"
      );

    return response.direcciones;
  }

  async getDireccionById(
    direccionId: string
  ): Promise<Direccion> {
    const response =
      await api.get<DireccionResponse>(
        `/direcciones/${direccionId}`
      );

    return response.direccion;
  }

  async crearDireccion(
    data: CrearDireccionDto
  ): Promise<DireccionResponse> {
    return api.post<DireccionResponse>(
      "/direcciones",
      data
    );
  }

  async marcarPrincipal(
    direccionId: string
  ): Promise<DireccionResponse> {
    return api.put<DireccionResponse>(
      `/direcciones/${direccionId}/principal`,
      {}
    );
  }
}

export const direccionService =
  new DireccionService();