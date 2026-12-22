import {
  useEffect,
  useState,
} from "react";

import {
  productoService,
  Producto,
} from "@/features/home/services/producto.services";

export function useCartRecommendations(
  productosEnCarrito: string[]
) {
  const [
    productos,
    setProductos,
  ] =
    useState<Producto[]>(
      []
    );

  const [
    loading,
    setLoading,
  ] =
    useState(false);

  const [
    error,
    setError,
  ] =
    useState<string | null>(
      null
    );

  /*
   * =====================================================
   * CLAVE DEL CARRITO
   * =====================================================
   */

  const carritoKey =
    productosEnCarrito
      .slice()
      .sort()
      .join("|");

  /*
   * =====================================================
   * CARGAR PRODUCTOS
   * =====================================================
   */

  useEffect(
    () => {
      let activo =
        true;

      async function loadRecommendations() {
        try {
          setLoading(
            true
          );

          setError(
            null
          );

          const response =
            await productoService.getProductosFiltrados(
              {}
            );

          if (!activo) {
            return;
          }

          if (
            !response.success
          ) {
            setProductos(
              []
            );

            return;
          }

          /*
           * Productos que ya están
           * dentro del carrito.
           */

          const carritoIds =
            new Set(
              productosEnCarrito
            );

          /*
           * Por ahora usamos productos
           * reales del catálogo y
           * excluimos los que el usuario
           * ya tiene en su carrito.
           *
           * Máximo 6 para mantener
           * pequeña la sección.
           */

          const recomendaciones =
            response.productos
              .filter(
                (
                  producto
                ) =>
                  !carritoIds.has(
                    producto.id
                  )
              )
              .slice(
                0,
                6
              );

          setProductos(
            recomendaciones
          );
        } catch (error) {
          console.error(
            "Error cargando recomendaciones del carrito:",
            error
          );

          if (
            activo
          ) {
            setProductos(
              []
            );

            setError(
              "No se pudieron cargar las recomendaciones."
            );
          }
        } finally {
          if (
            activo
          ) {
            setLoading(
              false
            );
          }
        }
      }

      loadRecommendations();

      return () => {
        activo =
          false;
      };
    },
    [
      carritoKey,
    ]
  );

  /*
   * =====================================================
   * RETURN
   * =====================================================
   */

  return {
    productos,
    loading,
    error,
  };
}