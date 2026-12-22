import {
  useCallback,
  useState,
} from "react";

import {
  router,
  useFocusEffect,
} from "expo-router";

import {
  carritoService,
  CarritoProducto,
} from "@/features/home/services/carrito.services";

import {
  productoService,
  Producto,
} from "@/features/home/services/producto.services";
import { addCatalogProductToCart } from "@/features/home/services/catalog-cart.services";

export function useCart() {
  /*
   * =====================================================
   * CARRITO
   * =====================================================
   */

  const [
    carrito,
    setCarrito,
  ] =
    useState<CarritoProducto[]>(
      []
    );

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    error,
    setError,
  ] =
    useState<string | null>(
      null
    );

  const [
    stockError,
    setStockError,
  ] = useState<string | null>(null);

  /*
   * =====================================================
   * ACTUALIZACIONES
   * =====================================================
   */

  const [
    productoActualizando,
    setProductoActualizando,
  ] =
    useState<string | null>(
      null
    );

  const [
    vaciando,
    setVaciando,
  ] =
    useState(false);

  /*
   * =====================================================
   * RECOMENDACIONES
   * =====================================================
   */

  const [
    recomendaciones,
    setRecomendaciones,
  ] =
    useState<Producto[]>(
      []
    );

  const [
    productoAgregando,
    setProductoAgregando,
  ] =
    useState<string | null>(
      null
    );

  /*
   * =====================================================
   * PRECIO
   * =====================================================
   */

  function getPrecio(
    producto: CarritoProducto
  ) {
    if (
      producto.precio_oferta !==
      null
    ) {
      return Number(
        producto.precio_oferta
      );
    }

    return Number(
      producto.precio ?? 0
    );
  }

  /*
   * =====================================================
   * RECOMENDACIONES
   * =====================================================
   */

  async function loadRecomendaciones(
    productosCarrito: CarritoProducto[]
  ) {
    try {
      const response =
        await productoService.getProductosFiltrados(
          {}
        );

      if (
        !response.success
      ) {
        setRecomendaciones(
          []
        );

        return;
      }

      /*
       * No mostramos como recomendación
       * algo que ya está en el carrito.
       */

      const idsCarrito =
        new Set(
          productosCarrito.map(
            (
              producto
            ) =>
              producto.id
          )
        );

      const productosDisponibles =
        response.productos.filter(
          (
            producto
          ) =>
            !idsCarrito.has(
              producto.id
            )
        );

      /*
       * Por ahora mostramos productos
       * reales disponibles en el backend.
       *
       * Todavía no existe un algoritmo
       * personalizado de recomendaciones.
       */

      setRecomendaciones(
        productosDisponibles.slice(
          0,
          8
        )
      );
    } catch (error) {
      console.error(
        "Error cargando recomendaciones:",
        error
      );

      /*
       * Las recomendaciones son opcionales.
       * No bloqueamos el carrito si fallan.
       */

      setRecomendaciones(
        []
      );
    }
  }

  /*
   * =====================================================
   * CARGAR CARRITO
   * =====================================================
   */

  async function loadCarrito() {
    try {
      setError(
        null
      );

      const response =
        await carritoService.getCarrito();

      if (
        !response.success
      ) {
        setError(
          "No se pudo cargar el carrito."
        );

        return;
      }

      setCarrito(
        response.carrito
      );

      await loadRecomendaciones(
        response.carrito
      );
    } catch (error) {
      console.error(
        "Error cargando carrito:",
        error
      );

      setError(
        "No se pudo cargar el carrito."
      );
    } finally {
      setLoading(
        false
      );
    }
  }

  useFocusEffect(
    useCallback(
      () => {
        setLoading(
          true
        );

        loadCarrito();
      },
      []
    )
  );

  /*
   * =====================================================
   * CAMBIAR CANTIDAD
   * =====================================================
   */

  async function cambiarCantidad(
    producto: CarritoProducto,
    nuevaCantidad: number
  ) {
    if (
      nuevaCantidad < 1 ||
      productoActualizando
    ) {
      return;
    }

    setProductoActualizando(
      producto.variante_id
    );

    try {
      const response =
        await carritoService.cambiarCantidad(
          producto.variante_id,
          nuevaCantidad
        );

      if (
        response.success
      ) {
        setStockError(null);
        setCarrito(
          (
            actual
          ) =>
            actual.map(
              (
                item
              ) =>
                item.variante_id ===
                producto.variante_id
                  ? {
                      ...item,

                      cantidad:
                        response
                          .item
                          .cantidad,
                    }
                  : item
            )
        );
      }
    } catch (error) {
      console.error(
        "Error actualizando cantidad:",
        error
      );
      setStockError(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar la cantidad por disponibilidad."
      );
      await loadCarrito();
    } finally {
      setProductoActualizando(
        null
      );
    }
  }

  /*
   * =====================================================
   * ELIMINAR PRODUCTO
   * =====================================================
   */

  async function eliminarProducto(
    varianteId: string
  ) {
    if (
      productoActualizando
    ) {
      return;
    }

    setProductoActualizando(
      varianteId
    );

    try {
      const response =
        await carritoService.eliminarProducto(
          varianteId
        );

      if (
        response.success
      ) {
        const nuevoCarrito =
          carrito.filter(
            (
              producto
            ) =>
              producto.variante_id !==
              varianteId
          );

        setCarrito(
          nuevoCarrito
        );

        await loadRecomendaciones(
          nuevoCarrito
        );
      }
    } catch (error) {
      console.error(
        "Error eliminando producto:",
        error
      );
    } finally {
      setProductoActualizando(
        null
      );
    }
  }

  /*
   * =====================================================
   * VACIAR CARRITO
   * =====================================================
   */

  async function vaciarCarrito() {
    if (
      carrito.length ===
        0 ||
      vaciando
    ) {
      return;
    }

    setVaciando(
      true
    );

    try {
      const response =
        await carritoService.vaciarCarrito();

      if (
        response.success
      ) {
        setCarrito(
          []
        );

        await loadRecomendaciones(
          []
        );
      }
    } catch (error) {
      console.error(
        "Error vaciando carrito:",
        error
      );
    } finally {
      setVaciando(
        false
      );
    }
  }

  /*
   * =====================================================
   * AGREGAR RECOMENDACIÓN
   * =====================================================
   */

  async function agregarRecomendado(
    productoId: string
  ) {
    if (
      productoAgregando
    ) {
      return;
    }

    setProductoAgregando(
      productoId
    );

    try {
      const result = await addCatalogProductToCart(productoId);
      if (result.status === "select_variant") {
        router.push({ pathname: "/producto/[id]", params: { id: productoId } });
      } else if (result.status === "unavailable") {
        setStockError(result.message);
      } else if (result.status === "error") {
        setStockError("No se pudo agregar el producto. Inténtalo de nuevo.");
      } else if (result.status === "added") {
        setStockError(null);
        /*
         * Recargamos para obtener el carrito
         * exactamente como lo devuelve backend.
         */

        await loadCarrito();
      }
    } catch (error) {
      console.error(
        "Error agregando recomendación al carrito:",
        error
      );
      setStockError(
        error instanceof Error
          ? error.message
          : "No se pudo agregar el producto por disponibilidad."
      );
    } finally {
      setProductoAgregando(
        null
      );
    }
  }

  /*
   * =====================================================
   * TOTALES
   * =====================================================
   */

  const total =
    carrito.reduce(
      (
        acumulado,
        producto
      ) =>
        acumulado +
        getPrecio(
          producto
        ) *
          producto.cantidad,
      0
    );

  const cantidadTotal =
    carrito.reduce(
      (
        acumulado,
        producto
      ) =>
        acumulado +
        producto.cantidad,
      0
    );

  /*
   * =====================================================
   * RETURN
   * =====================================================
   */

  return {
    carrito,

    loading,
    error,
    stockError,

    productoActualizando,
    vaciando,

    total,
    cantidadTotal,

    recomendaciones,
    productoAgregando,

    cambiarCantidad,
    eliminarProducto,
    vaciarCarrito,
    agregarRecomendado,
  };
}
