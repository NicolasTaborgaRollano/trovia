import {
  useCallback,
  useState,
} from "react";

import {
  useFocusEffect,
} from "expo-router";

import {
  Pedido,
  PedidoDetalle,
  PedidoEstado,
  pedidoService,
} from "@/features/home/services/pedido.services";

import {
  Entrega,
  entregaService,
} from "@/features/home/services/entrega.services";

import {
  Direccion,
  direccionService,
} from "@/features/home/services/direccion.services";

import {
  type DeliveryMapStore,
} from "@/features/delivery/components/DeliveryMap.types";

import {
  ProductInfoItem,
} from "@/features/seguimiento/components/ProductInfo";

import {
  createProductInfoItems,
} from "@/features/seguimiento/utils/productInfo.utils";

export interface TrackingMapPoint {
  latitude: number;
  longitude: number;
}

interface UseOrderTrackingResult {
  pedido:
    Pedido | null;

  entrega:
    Entrega | null;

  direccionEntrega:
    Direccion | null;

  stores:
    DeliveryMapStore[];

  productos:
    ProductInfoItem[];

  destinationPoint:
    TrackingMapPoint | null;

  courierPoint:
    TrackingMapPoint | null;

  cargando:
    boolean;

  error:
    string | null;
}

export function useOrderTracking(
  pedidoId: string
): UseOrderTrackingResult {
  const [
    pedido,
    setPedido,
  ] =
    useState<Pedido | null>(
      null
    );

  const [
    entrega,
    setEntrega,
  ] =
    useState<Entrega | null>(
      null
    );

  const [
    direccionEntrega,
    setDireccionEntrega,
  ] =
    useState<Direccion | null>(
      null
    );

  const [
    stores,
    setStores,
  ] =
    useState<
      DeliveryMapStore[]
    >([]);

  const [
    productos,
    setProductos,
  ] =
    useState<
      ProductInfoItem[]
    >([]);

  const [
    cargando,
    setCargando,
  ] =
    useState(true);

  const [
    error,
    setError,
  ] =
    useState<
      string | null
    >(null);

  useFocusEffect(
    useCallback(() => {
      let activo = true;

      let actualizando =
        false;

      let intervalId:
        | ReturnType<
            typeof setInterval
          >
        | null = null;

      function detenerPolling() {
        if (
          intervalId
        ) {
          clearInterval(
            intervalId
          );

          intervalId =
            null;
        }
      }

      async function cargarDireccion(
        pedidoActual: Pedido
      ) {
        if (
          !pedidoActual.direccion_id
        ) {
          if (
            activo
          ) {
            setDireccionEntrega(
              null
            );
          }

          return;
        }

        try {
          const direccion =
            await direccionService.getDireccionById(
              pedidoActual.direccion_id
            );

          if (
            activo
          ) {
            setDireccionEntrega(
              direccion
            );
          }
        } catch (
          direccionError
        ) {
          console.warn(
            "No se pudo cargar la dirección geográfica:",
            direccionError
          );

          if (
            activo
          ) {
            setDireccionEntrega(
              null
            );
          }
        }
      }

      function actualizarDatosPedido(
        pedidoActual: Pedido,
        detalles: PedidoDetalle[],
        entregaActual: Entrega
      ) {
        if (
          !activo
        ) {
          return;
        }

        setPedido(
          pedidoActual
        );

        setEntrega(
          entregaActual
        );

        setStores(
          createStorePoints(
            detalles
          )
        );

        setProductos(
          createProductInfoItems(
            detalles
          )
        );
      }

      async function cargarSeguimientoInicial(): Promise<
        PedidoEstado | null
      > {
        if (
          !pedidoId
        ) {
          setError(
            "ID de pedido inválido."
          );

          setCargando(
            false
          );

          return null;
        }

        try {
          actualizando =
            true;

          setCargando(
            true
          );

          setError(
            null
          );

          const [
            pedidoResponse,
            entregaResponse,
          ] =
            await Promise.all([
              pedidoService.getPedido(
                pedidoId
              ),

              entregaService.getEntregaByPedido(
                pedidoId
              ),
            ]);

          if (
            !activo
          ) {
            return null;
          }

          const pedidoActual =
            pedidoResponse.pedido;

          actualizarDatosPedido(
            pedidoActual,
            pedidoResponse.detalles,
            entregaResponse.entrega
          );

          await cargarDireccion(
            pedidoActual
          );

          return pedidoActual.estado;
        } catch (
          err
        ) {
          console.error(
            "Error cargando seguimiento:",
            err
          );

          if (
            activo
          ) {
            setError(
              err instanceof Error
                ? err.message
                : "No se pudo cargar el seguimiento."
            );
          }

          return null;
        } finally {
          actualizando =
            false;

          if (
            activo
          ) {
            setCargando(
              false
            );
          }
        }
      }

      async function actualizarSeguimiento() {
        if (
          !activo ||
          !pedidoId ||
          actualizando
        ) {
          return;
        }

        try {
          actualizando =
            true;

          const [
            pedidoResponse,
            entregaResponse,
          ] =
            await Promise.all([
              pedidoService.getPedido(
                pedidoId
              ),

              entregaService.getEntregaByPedido(
                pedidoId
              ),
            ]);

          if (
            !activo
          ) {
            return;
          }

          const pedidoActual =
            pedidoResponse.pedido;

          actualizarDatosPedido(
            pedidoActual,
            pedidoResponse.detalles,
            entregaResponse.entrega
          );

          if (
            pedidoActual.estado ===
              "ENTREGADO" ||
            pedidoActual.estado ===
              "CANCELADO"
          ) {
            detenerPolling();
          }
        } catch (
          err
        ) {
          console.warn(
            "No se pudo actualizar el seguimiento en segundo plano:",
            err
          );
        } finally {
          actualizando =
            false;
        }
      }

      async function iniciarSeguimiento() {
        const estadoInicial =
          await cargarSeguimientoInicial();

        if (
          !activo ||
          !estadoInicial
        ) {
          return;
        }

        if (
          estadoInicial ===
            "ENTREGADO" ||
          estadoInicial ===
            "CANCELADO"
        ) {
          return;
        }

        intervalId =
          setInterval(
            () => {
              void actualizarSeguimiento();
            },
            5000
          );
      }

      void iniciarSeguimiento();

      return () => {
        activo =
          false;

        detenerPolling();
      };
    }, [pedidoId])
  );

  const destinationPoint =
    createMapPoint(
      direccionEntrega?.latitud,
      direccionEntrega?.longitud
    );

  const courierPoint =
    createMapPoint(
      entrega?.latitud_actual,
      entrega?.longitud_actual
    );

  return {
    pedido,

    entrega,

    direccionEntrega,

    stores,

    productos,

    destinationPoint,

    courierPoint,

    cargando,

    error,
  };
}

function createStorePoints(
  detalles: PedidoDetalle[]
): DeliveryMapStore[] {
  const stores:
    DeliveryMapStore[] = [];

  for (
    const detalle of detalles
  ) {
    const point =
      createMapPoint(
        detalle.comercio_latitud,
        detalle.comercio_longitud
      );

    if (
      !point
    ) {
      continue;
    }

    const comercioId =
      detalle.comercio_id;

    const duplicated =
      stores.some(
        (
          store
        ) =>
          (
            comercioId &&
            store.id ===
              comercioId
          ) ||
          (
            store.latitude ===
              point.latitude &&
            store.longitude ===
              point.longitude
          )
      );

    if (
      duplicated
    ) {
      continue;
    }

    stores.push({
      id:
        comercioId,

      label:
        detalle.comercio ||
        "Tienda",

      latitude:
        point.latitude,

      longitude:
        point.longitude,
    });
  }

  return stores;
}

function createMapPoint(
  latitud:
    | string
    | number
    | null
    | undefined,

  longitud:
    | string
    | number
    | null
    | undefined
): TrackingMapPoint | null {
  if (
    latitud === null ||
    latitud === undefined ||
    longitud === null ||
    longitud === undefined
  ) {
    return null;
  }

  const latitude =
    Number(
      latitud
    );

  const longitude =
    Number(
      longitud
    );

  if (
    !Number.isFinite(
      latitude
    ) ||
    !Number.isFinite(
      longitude
    ) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  return {
    latitude,
    longitude,
  };
}
