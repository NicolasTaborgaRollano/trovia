import {
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  router,
  useFocusEffect,
} from "expo-router";

import {
  useCallback,
  useMemo,
  useState,
} from "react";

import {
  Screen,
} from "@/components/Screen";

import {
  Pedido,
  pedidoService,
} from "@/features/home/services/pedido.services";

import {
  PedidosHeader,
} from "@/features/pedidos/components/PedidosHeader";

import {
  PedidoFiltro,
  PedidosFilters,
} from "@/features/pedidos/components/PedidosFilters";

import {
  PedidoCard,
} from "@/features/pedidos/components/PedidoCard";

import {
  PedidosStatusState,
} from "@/features/pedidos/components/PedidosStatusState";

export default function PedidosScreen() {
  /*
   * =====================================================
   * ESTADOS
   * =====================================================
   */

  const [
    pedidos,
    setPedidos,
  ] = useState<Pedido[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<string | null>(null);

  const [
    filtro,
    setFiltro,
  ] = useState<PedidoFiltro>(
    "TODOS"
  );

  const [
    cantidades,
    setCantidades,
  ] = useState<
    Record<string, number>
  >({});

  const [
    refreshKey,
    setRefreshKey,
  ] = useState(0);

  /*
   * =====================================================
   * CARGAR PEDIDOS
   * =====================================================
   */

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadPedidos() {
        try {
          setLoading(true);
          setError(null);
          setCantidades({});

          const response =
            await pedidoService.getPedidos();

          if (!active) {
            return;
          }

          if (!response.success) {
            setPedidos([]);

            setError(
              "No se pudieron cargar los pedidos."
            );

            return;
          }

          const pedidosRecibidos =
            response.pedidos ?? [];

          setPedidos(
            pedidosRecibidos
          );

          setLoading(false);

          /*
           * Obtener cantidades reales desde
           * los detalles de cada pedido.
           *
           * Si falla un detalle, mantenemos
           * visible su tarjeta y simplemente
           * omitimos la cantidad.
           */

          const resultados =
            await Promise.allSettled(
              pedidosRecibidos.map(
                async (pedido) => {
                  const detalleResponse =
                    await pedidoService.getPedido(
                      pedido.id
                    );

                  if (
                    !detalleResponse.success
                  ) {
                    return null;
                  }

                  const cantidad =
                    detalleResponse.detalles.reduce(
                      (
                        total,
                        detalle
                      ) => {
                        return (
                          total +
                          Number(
                            detalle.cantidad
                          )
                        );
                      },
                      0
                    );

                  return {
                    id: pedido.id,
                    cantidad,
                  };
                }
              )
            );

          if (!active) {
            return;
          }

          const nuevasCantidades: Record<
            string,
            number
          > = {};

          resultados.forEach(
            (resultado) => {
              if (
                resultado.status ===
                "fulfilled" &&
                resultado.value !== null
              ) {
                nuevasCantidades[
                  resultado.value.id
                ] =
                  resultado.value.cantidad;
              }
            }
          );

          setCantidades(
            nuevasCantidades
          );
        } catch (loadError) {
          if (!active) {
            return;
          }

          console.error(
            "Error cargando pedidos:",
            loadError
          );

          setPedidos([]);

          setError(
            "No se pudieron cargar los pedidos. Intenta nuevamente."
          );
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      loadPedidos();

      return () => {
        active = false;
      };
    }, [refreshKey])
  );

  /*
   * =====================================================
   * CONTADORES REALES
   * =====================================================
   */

  const counts =
    useMemo(() => {
      const activos =
        pedidos.filter(
          (pedido) =>
            pedido.estado ===
              "CONFIRMADO" ||
            pedido.estado ===
              "EN_PREPARACION" ||
            pedido.estado ===
              "EN_CAMINO"
        ).length;

      const pendientes =
        pedidos.filter(
          (pedido) =>
            pedido.estado ===
            "PENDIENTE"
        ).length;

      const cancelados =
        pedidos.filter(
          (pedido) =>
            pedido.estado ===
            "CANCELADO"
        ).length;

      return {
        todos: pedidos.length,
        activos,
        pendientes,
        cancelados,
      };
    }, [pedidos]);

  /*
   * =====================================================
   * FILTRAR PEDIDOS
   * =====================================================
   */

  const pedidosFiltrados =
    useMemo(() => {
      switch (filtro) {
        case "ACTIVOS":
          return pedidos.filter(
            (pedido) =>
              pedido.estado ===
                "CONFIRMADO" ||
              pedido.estado ===
                "EN_PREPARACION" ||
              pedido.estado ===
                "EN_CAMINO"
          );

        case "PENDIENTES":
          return pedidos.filter(
            (pedido) =>
              pedido.estado ===
              "PENDIENTE"
          );

        case "CANCELADOS":
          return pedidos.filter(
            (pedido) =>
              pedido.estado ===
              "CANCELADO"
          );

        case "TODOS":
        default:
          return pedidos;
      }
    }, [
      pedidos,
      filtro,
    ]);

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
    } else {
      router.replace(
        "/(tabs)/home"
      );
    }
  }

  function handlePedidoPress(
    pedidoId: string
  ) {
    router.push({
      pathname:
        "/pedido/[id]",

      params: {
        id: pedidoId,
      },
    });
  }

  /*
   * =====================================================
   * REINTENTAR
   * =====================================================
   */

  function handleRetry() {
    setRefreshKey(
      (current) =>
        current + 1
    );
  }

  /*
   * =====================================================
   * INTERFAZ
   * =====================================================
   */

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          styles.container
        }
      >
        {/* HEADER */}

        <PedidosHeader
          onBack={handleGoBack}
        />

        {/* FILTROS */}

        {!loading &&
          !error &&
          pedidos.length > 0 && (
            <PedidosFilters
              selected={filtro}
              onChange={setFiltro}
              counts={counts}
            />
          )}

        {/* ESTADO DE CARGA */}

        {loading && (
          <PedidosStatusState
            loading
          />
        )}

        {/* ERROR */}

        {!loading && error && (
          <PedidosStatusState
            error={error}
            onRetry={handleRetry}
          />
        )}

        {/* SIN PEDIDOS */}

        {!loading &&
          !error &&
          pedidos.length === 0 && (
            <PedidosStatusState
              empty
            />
          )}

        {/* FILTRO SIN RESULTADOS */}

        {!loading &&
          !error &&
          pedidos.length > 0 &&
          pedidosFiltrados.length === 0 && (
            <PedidosStatusState
              filteredEmpty
            />
          )}

        {/* LISTADO */}

        {!loading &&
          !error &&
          pedidosFiltrados.length > 0 && (
            <View style={styles.list}>
              {pedidosFiltrados.map(
                (pedido) => (
                  <PedidoCard
                    key={pedido.id}

                    pedido={pedido}

                    cantidadProductos={
                      cantidades[
                        pedido.id
                      ]
                    }

                    onPress={() =>
                      handlePedidoPress(
                        pedido.id
                      )
                    }
                  />
                )
              )}
            </View>
          )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 4,
    paddingTop: 12,
    paddingBottom: 40,
  },

  list: {
    gap: 13,
  },
});