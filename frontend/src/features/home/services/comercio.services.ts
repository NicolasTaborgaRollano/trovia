import { api } from "@/services/api";

export interface Comercio {
  id: string;

  nombre: string;

  descripcion: string | null;

  categoria_id: string | null;

  categoria: string | null;

  direccion: string | null;

  ciudad: string | null;

  latitud: number | null;

  longitud: number | null;

  imagen_url: string | null;

  calificacion: number | null;

  horario_cierre: string | null;

  activo: boolean;

  created_at: string;

  updated_at: string;
}

export interface ComerciosResponse {
  success: boolean;

  comercios: Comercio[];
}

export interface ComercioResponse {
  success: boolean;

  comercio: Comercio;
}

class ComercioService {
  async getComercios(): Promise<ComerciosResponse> {
    return api.get<ComerciosResponse>(
      "/comercios"
    );
  }

  async getComerciosByCategoria(
    categoria: string
  ): Promise<ComerciosResponse> {
    const categoriaEncoded =
      encodeURIComponent(
        categoria
      );

    return api.get<ComerciosResponse>(
      `/comercios?categoria=${categoriaEncoded}`
    );
  }

  async getComercioById(
    id: string
  ): Promise<ComercioResponse> {
    return api.get<ComercioResponse>(
      `/comercios/${id}`
    );
  }
}

export const comercioService =
  new ComercioService();