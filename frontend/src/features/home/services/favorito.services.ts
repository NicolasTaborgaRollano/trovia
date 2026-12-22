import { api } from "@/services/api";

export interface Favorito {
  id: string;
  usuario_id: string;
  producto_id: string;
  created_at: string;
}

export interface FavoritoProducto {
  favorito_id: string;
  favorito_created_at: string;

  id: string;
  nombre: string;
  descripcion: string | null;

  precio: number | null;
  precio_oferta: number | null;

  imagen_url: string | null;

  comercio_id: string;
  comercio: string;

  categoria_id: string;
  categoria: string;
}

export interface FavoritosResponse {
  success: boolean;
  favoritos: FavoritoProducto[];
}

export interface EstadoFavoritoResponse {
  success: boolean;
  favorito: boolean;
}

export interface AgregarFavoritoResponse {
  success: boolean;
  message: string;
  favorito: Favorito;
}

export interface QuitarFavoritoResponse {
  success: boolean;
  message: string;
  eliminado: boolean;
}

class FavoritoService {
  async getFavoritos(): Promise<FavoritosResponse> {
    return api.get<FavoritosResponse>(
      "/favoritos"
    );
  }

  async getEstadoFavorito(
    productoId: string
  ): Promise<EstadoFavoritoResponse> {
    const productoIdEncoded =
      encodeURIComponent(productoId);

    return api.get<EstadoFavoritoResponse>(
      `/favoritos/${productoIdEncoded}/estado`
    );
  }

  async agregarFavorito(
    productoId: string
  ): Promise<AgregarFavoritoResponse> {
    const productoIdEncoded =
      encodeURIComponent(productoId);

    return api.post<AgregarFavoritoResponse>(
      `/favoritos/${productoIdEncoded}`,
      {}
    );
  }

  async quitarFavorito(
    productoId: string
  ): Promise<QuitarFavoritoResponse> {
    const productoIdEncoded =
      encodeURIComponent(productoId);

    return api.delete<QuitarFavoritoResponse>(
      `/favoritos/${productoIdEncoded}`
    );
  }
}

export const favoritoService =
  new FavoritoService();