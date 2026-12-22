import {
  useEffect,
  useState,
} from "react";

import {
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  router,
} from "expo-router";

import {
  Screen,
} from "@/components/Screen";
import { AppText } from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  Producto,
  productoService,
} from "@/features/home/services/producto.services";

import {
  CartBenefits,
} from "@/features/carrito/components/CartBenefits";

import {
  CartCheckOutButton,
} from "@/features/carrito/components/CartCheckOutButton";

import {
  CartHeader,
} from "@/features/carrito/components/CartHeader";

import {
  CartProductCard,
} from "@/features/carrito/components/CartProductCard";

import {
  CartProductHeader,
} from "@/features/carrito/components/CartProductHeader";

import {
  CartRecommendations,
} from "@/features/carrito/components/CartRecommendations";

import {
  CartStatusState,
} from "@/features/carrito/components/CartStatusState";

import {
  CartSummaryCard,
} from "@/features/carrito/components/CartSummaryCard";

import {
  EmptyCartState,
} from "@/features/carrito/components/EmptyCartState";

import {
  useCart,
} from "@/features/carrito/hooks/useCart";

export default function CarritoScreen() {
  const {
    carrito,
    loading,
    error,
    stockError,
    productoActualizando,
    vaciando,
    total,
    cantidadTotal,
    cambiarCantidad,
    eliminarProducto,
    vaciarCarrito,
  } = useCart();

  const [
    recomendaciones,
    setRecomendaciones,
  ] = useState<Producto[]>(
    []
  );

  /*
   * =====================================================
   * PRODUCTOS
   * =====================================================
   */

  useEffect(() => {
    let mounted =
      true;

    async function loadProductos() {
      try {
        const response =
          await productoService.getProductosFiltrados(
            {}
          );

        if (
          mounted &&
          response.success
        ) {
          setRecomendaciones(
            response.productos
          );
        }
      } catch (error) {
        console.error(
          "Error cargando productos para recomendaciones:",
          error
        );

        if (mounted) {
          setRecomendaciones(
            []
          );
        }
      }
    }

    loadProductos();

    return () => {
      mounted =
        false;
    };
  }, []);

  /*
   * =====================================================
   * NAVEGACIÓN
   * =====================================================
   */

  function handleGoBack() {
    if (
      router.canGoBack()
    ) {
      router.back();

      return;
    }

    router.replace(
      "/(tabs)/home"
    );
  }

  function handleProductoPress(
    productoId: string
  ) {
    router.push({
      pathname:
        "/producto/[id]",

      params: {
        id:
          productoId,
      },
    });
  }

  function handleExplore() {
    router.push(
      "/(tabs)/explore"
    );
  }

  function handleCheckout() {
    router.push(
      "/checkout"
    );
  }

  /*
   * =====================================================
   * PRODUCTOS EN CARRITO
   * =====================================================
   */

  const productosEnCarrito =
    new Set(
      carrito.map(
        (
          producto
        ) =>
          producto.id
      )
    );

  /*
   * Buscamos la versión completa del producto
   * dentro del catálogo para tener:
   *
   * categoria
   * comercio_id
   *
   * sin depender de que CarritoProducto
   * tenga esos campos.
   */

  const productosCompletosEnCarrito =
    recomendaciones.filter(
      (
        producto
      ) =>
        productosEnCarrito.has(
          producto.id
        )
    );

  /*
   * =====================================================
   * CATEGORÍAS DEL CARRITO
   * =====================================================
   */

  const categoriasCarrito =
    new Set<string>(
      productosCompletosEnCarrito
        .map(
          (
            producto
          ) =>
            producto.categoria
        )
        .filter(
          (
            categoria
          ): categoria is string =>
            Boolean(
              categoria
            )
        )
    );

  /*
   * =====================================================
   * TIENDAS DEL CARRITO
   * =====================================================
   */

  const comerciosCarrito =
    new Set<string>(
      productosCompletosEnCarrito
        .map(
          (
            producto
          ) =>
            producto.comercio_id
        )
        .filter(
          (
            comercioId
          ): comercioId is string =>
            Boolean(
              comercioId
            )
        )
    );

  /*
   * =====================================================
   * PRODUCTOS DISPONIBLES PARA RECOMENDAR
   * =====================================================
   */

  const productosFueraDelCarrito =
    recomendaciones.filter(
      (
        producto
      ) =>
        !productosEnCarrito.has(
          producto.id
        )
    );

  /*
   * =====================================================
   * PRODUCTOS SIMILARES
   * =====================================================
   *
   * Similar =
   * misma categoría que al menos
   * uno de los productos del carrito.
   */

  const productosSimilares =
    productosFueraDelCarrito
      .filter(
        (
          producto
        ) =>
          Boolean(
            producto.categoria
          ) &&
          categoriasCarrito.has(
            producto.categoria as string
          )
      )
      .slice(
        0,
        6
      );

  /*
   * =====================================================
   * MISMA TIENDA
   * =====================================================
   *
   * Coincide comercio_id con al menos
   * uno de los productos del carrito.
   */

  const productosMismaTienda =
    productosFueraDelCarrito
      .filter(
        (
          producto
        ) =>
          Boolean(
            producto.comercio_id
          ) &&
          comerciosCarrito.has(
            producto.comercio_id
          )
      )
      .slice(
        0,
        6
      );

  /*
   * =====================================================
   * RECOMENDACIONES CARRITO VACÍO
   * =====================================================
   */

  const recomendacionesVacio =
    recomendaciones
      .slice(
        0,
        6
      );

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
        contentContainerStyle={
          styles.container
        }
      >
        <CartHeader
          cantidadTotal={
            cantidadTotal
          }
          onBack={
            handleGoBack
          }
        />

        <CartStatusState
          loading={
            loading
          }
          error={
            error
          }
        />

        {/* =============================================
         * CARRITO VACÍO
         * ============================================= */}

        {!loading &&
          !error &&
          carrito.length ===
            0 && (
            <>
              <EmptyCartState
                onExplore={
                  handleExplore
                }
              />

              <CartRecommendations
                productos={
                  recomendacionesVacio
                }
              />

              <CartBenefits />
            </>
          )}

        {/* =============================================
         * CARRITO CON PRODUCTOS
         * ============================================= */}

        {!loading &&
          !error &&
          carrito.length >
            0 && (
            <>
              <CartProductHeader
                cantidadTotal={
                  cantidadTotal
                }
                vaciando={
                  vaciando
                }
                onVaciar={
                  vaciarCarrito
                }
              />

              {stockError ? (
                <AppText style={styles.stockError}>
                  {stockError}
                </AppText>
              ) : null}

              <View
                style={
                  styles.products
                }
              >
                {carrito.map(
                  (
                    producto
                  ) => (
                    <CartProductCard
                      key={
                        producto.carrito_id
                      }
                      producto={
                        producto
                      }
                      actualizando={
                        productoActualizando ===
                        producto.variante_id
                      }
                      onPress={
                        handleProductoPress
                      }
                      onCambiarCantidad={
                        cambiarCantidad
                      }
                      onEliminar={
                        eliminarProducto
                      }
                    />
                  )
                )}
              </View>

              <CartSummaryCard
                cantidadTotal={
                  cantidadTotal
                }
                subtotal={
                  total
                }
              />

              {/* =======================================
               * FILA 1
               * ======================================= */}

              <CartRecommendations
                titulo="Productos similares"
                productos={
                  productosSimilares
                }
              />

              {/* =======================================
               * FILA 2
               * ======================================= */}

              <CartRecommendations
                titulo="Productos de la misma tienda"
                productos={
                  productosMismaTienda
                }
              />

              <CartCheckOutButton
                onPress={
                  handleCheckout
                }
              />

              <CartBenefits />
            </>
          )}
      </ScrollView>
    </Screen>
  );
}

const styles =
  StyleSheet.create({
    container: {
      paddingHorizontal:
        Theme.spacing.lg,

      paddingTop:
        2,

      paddingBottom:
        36,
    },

    products: {
      width:
        "100%",
    },

    stockError: {
      marginBottom: 10,
      color: Theme.colors.error,
      fontSize: 13,
      lineHeight: 18,
    },
  });
