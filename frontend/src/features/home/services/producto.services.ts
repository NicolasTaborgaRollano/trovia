import { api } from "@/services/api";

export interface Producto {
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

  activo: boolean;

  created_at: string;
  updated_at: string;
}

export interface ProductosResponse {
  success: boolean;
  productos: Producto[];
}

export interface ProductoResponse {
  success: boolean;
  producto: ProductoDetalle;
}

export interface ProductoCaracteristica {
  id: string;
  nombre: string;
  valor: string | null;
  orden: number;
}

export interface ProductoVariante {
  id: string;
  producto_id: string;
  sku: string | null;
  tamano: string | null;
  color: string | null;
  atributos: Record<string, unknown>;
  precio: number;
  precio_oferta: number | null;
  stock: number;
  activo: boolean;
}

export interface ProductoDetalle extends Producto {
  calificacion_promedio: number | null;
  cantidad_resenas: number;
  stock: number;
  inventario_controlado: boolean;
  disponible: boolean | null;
  caracteristicas: ProductoCaracteristica[];
  variantes: ProductoVariante[];
}

export interface ProductoFilters {
  search?: string;
  categoria?: string;
  comercioId?: string;

  precioMin?: number;
  precioMax?: number;

  soloOfertas?: boolean;

  orden?:
    | "relevancia"
    | "precio_asc"
    | "precio_desc";
}

class ProductoService {
  async getProductos(): Promise<ProductosResponse> {
    return api.get<ProductosResponse>("/productos");
  }

  async getProductosFiltrados(
    filters: ProductoFilters
  ): Promise<ProductosResponse> {
    const params: string[] = [];

    if (filters.search?.trim()) {
      params.push(
        `search=${encodeURIComponent(
          filters.search.trim()
        )}`
      );
    }

    if (filters.categoria?.trim()) {
      params.push(
        `categoria=${encodeURIComponent(
          filters.categoria.trim()
        )}`
      );
    }

    if (filters.comercioId?.trim()) {
      params.push(
        `comercio_id=${encodeURIComponent(
          filters.comercioId.trim()
        )}`
      );
    }

    if (filters.precioMin !== undefined) {
      params.push(
        `precio_min=${encodeURIComponent(
          String(filters.precioMin)
        )}`
      );
    }

    if (filters.precioMax !== undefined) {
      params.push(
        `precio_max=${encodeURIComponent(
          String(filters.precioMax)
        )}`
      );
    }

    if (filters.soloOfertas) {
      params.push("ofertas=true");
    }

    if (filters.orden) {
      params.push(
        `orden=${encodeURIComponent(
          filters.orden
        )}`
      );
    }

    const query = params.length
      ? `?${params.join("&")}`
      : "";

    return api.get<ProductosResponse>(
      `/productos${query}`
    );
  }

  async searchProductos(
    search: string
  ): Promise<ProductosResponse> {
    return this.getProductosFiltrados({
      search,
      orden: "relevancia",
    });
  }

  async getProductosByCategoria(
    categoria: string
  ): Promise<ProductosResponse> {
    return this.getProductosFiltrados({
      categoria,
    });
  }

  async getProductosByComercio(
    comercioId: string
  ): Promise<ProductosResponse> {
    return this.getProductosFiltrados({
      comercioId,
    });
  }

  async getProductoById(
    id: string
  ): Promise<ProductoResponse> {
    return api.get<ProductoResponse>(
      `/productos/${id}`
    );
  }
}

export const productoService =
  new ProductoService();
