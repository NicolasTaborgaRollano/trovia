export type Orden =
  | "relevancia"
  | "precio_asc"
  | "precio_desc";

export interface FilterOption {
  id: string;

  label: string;
}

export interface ProductosFilterParams {
  [key: string]:
    | string
    | undefined;

  categoria?: string;

  comercio_id?: string;

  precio_min?: string;

  precio_max?: string;

  ofertas?: string;

  orden?: string;
}