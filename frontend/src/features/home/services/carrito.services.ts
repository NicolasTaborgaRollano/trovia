import { api } from "@/services/api";

export interface CarritoItem {
  id: string;

  usuario_id: string;
  producto_id: string;
  variante_id: string;

  cantidad: number;

  created_at: string;
  updated_at: string;
}

export interface CarritoProducto {
  carrito_id: string;

  cantidad: number;

  id: string;
  nombre: string;
  descripcion: string | null;

  variante_id: string;
  sku: string | null;
  tamano: string | null;
  color: string | null;
  atributos: Record<string, unknown>;

  precio: number;
  precio_oferta: number | null;

  imagen_url: string | null;

  comercio_id: string;
  comercio: string;

  categoria_id: string;
  categoria: string;

  stock: number;
  inventario_controlado: boolean;

  created_at: string;
  updated_at: string;
}

export interface CarritoResponse {
  success: boolean;
  carrito: CarritoProducto[];
}

export interface AgregarCarritoResponse {
  success: boolean;
  message: string;
  item: CarritoItem;
}

export interface ActualizarCantidadResponse {
  success: boolean;
  message: string;
  item: CarritoItem;
}

export interface EliminarCarritoResponse {
  success: boolean;
  message: string;
  eliminado: boolean;
}

export interface VaciarCarritoResponse {
  success: boolean;
  message: string;
  eliminados: number;
}

class CarritoService {
  async getCarrito(): Promise<CarritoResponse> {
    return api.get<CarritoResponse>(
      "/carrito"
    );
  }

  async agregarProducto(
    varianteId: string,
    cantidad: number = 1
  ): Promise<AgregarCarritoResponse> {
    const varianteIdEncoded =
      encodeURIComponent(varianteId);

    return api.post<AgregarCarritoResponse>(
      `/carrito/${varianteIdEncoded}`,
      {
        cantidad,
      }
    );
  }

  async cambiarCantidad(
    varianteId: string,
    cantidad: number
  ): Promise<ActualizarCantidadResponse> {
    const varianteIdEncoded =
      encodeURIComponent(varianteId);

    return api.put<ActualizarCantidadResponse>(
      `/carrito/${varianteIdEncoded}`,
      {
        cantidad,
      }
    );
  }

  async eliminarProducto(
    varianteId: string
  ): Promise<EliminarCarritoResponse> {
    const varianteIdEncoded =
      encodeURIComponent(varianteId);

    return api.delete<EliminarCarritoResponse>(
      `/carrito/${varianteIdEncoded}`
    );
  }

  async vaciarCarrito(): Promise<VaciarCarritoResponse> {
    return api.delete<VaciarCarritoResponse>(
      "/carrito"
    );
  }
}

export const carritoService =
  new CarritoService();
