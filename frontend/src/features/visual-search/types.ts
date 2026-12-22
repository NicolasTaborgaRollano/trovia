export interface VisualSearchProduct {
  id: string;

  nombre: string;

  descripcion:
    | string
    | null;

  precio:
    | number
    | string
    | null;

  precio_oferta:
    | number
    | string
    | null;

  imagen_url:
    | string
    | null;

  comercio_id: string;

  comercio: string;

  categoria_id: string;

  categoria: string;

  activo: boolean;

  created_at: string;

  updated_at: string;

  similaridad: number;

  porcentaje: number;

  posicion: number;
}

export interface VisualSearchResponse {
  success: boolean;

  imagen: string;

  total_openclip: number;

  total_productos: number;

  productos: VisualSearchProduct[];

  message?: string;

  error?: string;
}