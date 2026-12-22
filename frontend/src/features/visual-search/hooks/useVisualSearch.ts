import {
  useCallback,
  useState,
} from "react";

import {
  visualSearchService,
} from "../services/visualSearch.service";

import {
  VisualSearchProduct,
} from "../types";

export function useVisualSearch() {
  const [
    productos,
    setProductos,
  ] = useState<
    VisualSearchProduct[]
  >([]);

  const [
    loading,
    setLoading,
  ] = useState(
    false
  );

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(
    null
  );

  const [
    imagenEscaneada,
    setImagenEscaneada,
  ] = useState<
    string | null
  >(
    null
  );

  const [
    totalResultados,
    setTotalResultados,
  ] = useState(
    0
  );

  /*
   * =====================================================
   * BUSCAR PRODUCTOS SIMILARES
   * =====================================================
   */

  const searchByImage =
    useCallback(
      async (
        imageUri: string
      ) => {
        try {
          setLoading(
            true
          );

          setError(
            null
          );

          setImagenEscaneada(
            imageUri
          );

          /*
           * Limpiar resultados
           * anteriores mientras
           * hacemos una nueva búsqueda.
           */

          setProductos(
            []
          );

          setTotalResultados(
            0
          );

          const response =
            await visualSearchService.searchByImage(
              imageUri
            );

          const productosEncontrados =
            response.productos ??
            [];

          setProductos(
            productosEncontrados
          );

          setTotalResultados(
            response.total_productos ??
            productosEncontrados.length
          );

          return response;
        } catch (
          error
        ) {
          console.error(
            "❌ Error búsqueda visual:",
            error
          );

          const message =
            error instanceof Error
              ? error.message
              : "No se pudo realizar la búsqueda visual.";

          setError(
            message
          );

          setProductos(
            []
          );

          setTotalResultados(
            0
          );

          return null;
        } finally {
          setLoading(
            false
          );
        }
      },
      []
    );

  /*
   * =====================================================
   * LIMPIAR RESULTADOS
   * =====================================================
   */

  const clearResults =
    useCallback(
      () => {
        setProductos(
          []
        );

        setImagenEscaneada(
          null
        );

        setError(
          null
        );

        setTotalResultados(
          0
        );

        setLoading(
          false
        );
      },
      []
    );

  /*
   * =====================================================
   * LIMPIAR SOLO ERROR
   * =====================================================
   */

  const clearError =
    useCallback(
      () => {
        setError(
          null
        );
      },
      []
    );

  /*
   * =====================================================
   * ESTADOS DERIVADOS
   * =====================================================
   */

  const hasResults =
    productos.length >
    0;

  const hasError =
    error !==
    null;

  return {
    /*
     * DATA
     */

    productos,

    imagenEscaneada,

    totalResultados,

    /*
     * STATE
     */

    loading,

    error,

    hasResults,

    hasError,

    /*
     * ACTIONS
     */

    searchByImage,

    clearResults,

    clearError,
  };
}