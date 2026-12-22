import { api } from "@/services/api";

/*
 * =====================================================
 * CATEGORÍA
 * =====================================================
 */

export interface Categoria {
  id: string;
  nombre: string;
  icono: string | null;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

/*
 * =====================================================
 * CATEGORÍA POR AUDIENCIA
 * =====================================================
 */

export interface CategoriaPorAudiencia
  extends Categoria {
  audiencia: string;
  seccion: string | null;
  orden: number;
}

/*
 * =====================================================
 * RESPONSES
 * =====================================================
 */

export interface CategoriasResponse {
  success: boolean;
  categorias: Categoria[];
}

export interface CategoriaResponse {
  success: boolean;
  categoria: Categoria;
  message?: string;
}

export interface CategoriasPorAudienciaResponse {
  success: boolean;
  audiencia: string;
  categorias: CategoriaPorAudiencia[];
  message?: string;
}

/*
 * =====================================================
 * TODAS LAS CATEGORÍAS
 * =====================================================
 */

async function getCategorias(): Promise<CategoriasResponse> {
  return api.get<CategoriasResponse>(
    "/categorias"
  );
}

/*
 * =====================================================
 * CATEGORÍA POR ID
 * =====================================================
 */

async function getCategoriaById(
  id: string
): Promise<CategoriaResponse> {
  return api.get<CategoriaResponse>(
    `/categorias/${id}`
  );
}

/*
 * =====================================================
 * CATEGORÍAS POR AUDIENCIA
 * =====================================================
 *
 * Ejemplos:
 *
 * Hombre
 * Mujer
 * Niños
 * =====================================================
 */

async function getCategoriasByAudiencia(
  audiencia: string
): Promise<CategoriasPorAudienciaResponse> {
  const audienciaEncoded =
    encodeURIComponent(
      audiencia
    );

  return api.get<CategoriasPorAudienciaResponse>(
    `/categorias/audiencia/${audienciaEncoded}`
  );
}

/*
 * =====================================================
 * SERVICE
 * =====================================================
 */

export const categoriaService = {
  getCategorias,
  getCategoriaById,
  getCategoriasByAudiencia,
};