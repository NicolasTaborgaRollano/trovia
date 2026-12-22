import {
  findAllCategorias,
  findCategoriaById,
  findCategoriasByAudiencia,
} from "../models/categoria.model";

/*
 * =====================================================
 * TODAS LAS CATEGORÍAS
 * =====================================================
 */

export async function getCategorias() {
  const categorias =
    await findAllCategorias();

  return {
    success: true,
    categorias,
  };
}

/*
 * =====================================================
 * CATEGORÍA POR ID
 * =====================================================
 */

export async function getCategoriaById(
  id: string
) {
  const categoria =
    await findCategoriaById(id);

  if (!categoria) {
    return {
      success: false,
      message: "Categoría no encontrada.",
    };
  }

  return {
    success: true,
    categoria,
  };
}

/*
 * =====================================================
 * CATEGORÍAS POR AUDIENCIA
 * =====================================================
 *
 * Obtiene las categorías de una audiencia:
 *
 * - Hombre
 * - Mujer
 * - Niños
 *
 * El modelo se encarga de:
 * - Filtrar categorías activas.
 * - Filtrar asociaciones activas.
 * - Agrupar mediante el campo seccion.
 * - Ordenar mediante el campo orden.
 *
 * Este servicio devuelve los datos sin
 * modificar los nombres de las categorías.
 * =====================================================
 */

export async function getCategoriasByAudiencia(
  audiencia: string
) {
  const categorias =
    await findCategoriasByAudiencia(
      audiencia
    );

  return {
    success: true,
    audiencia,
    categorias,
  };
}