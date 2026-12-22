import {
  StyleSheet,
  View,
} from "react-native";

import {
  router,
  useLocalSearchParams,
} from "expo-router";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import { Theme } from "@/theme";

import DeliveryMap from "@/features/delivery/components/DeliveryMap";

import {
  TrackingHeader,
} from "@/features/seguimiento/components/TrackingHeader";

import {
  TrackingStatusCard,
} from "@/features/seguimiento/components/TrackingStatusCard";

import {
  TrackingBottomSheet,
} from "@/features/seguimiento/components/TrackingBottomSheet";

import {
  TrackingLoading,
} from "@/features/seguimiento/components/TrackingLoading";

import {
  TrackingError,
} from "@/features/seguimiento/components/TrackingError";

import {
  useOrderTracking,
} from "@/features/seguimiento/hooks/useOrderTracking";

export default function SeguimientoScreen() {
  const params =
    useLocalSearchParams<{
      id?: string;
    }>();

  const pedidoId =
    typeof params.id === "string"
      ? params.id
      : "";

  const {
    pedido,

    entrega,

    direccionEntrega,

    stores,

    productos,

    destinationPoint,

    courierPoint,

    cargando,

    error,
  } =
    useOrderTracking(
      pedidoId
    );

  function handleGoBack() {
    router.replace(
      "/(tabs)/home"
    );
  }

  /*
   * CARGANDO
   */
  if (cargando) {
    return (
      <SafeAreaView
        style={
          styles.safeArea
        }
        edges={[
          "top",
        ]}
      >
        <TrackingLoading />
      </SafeAreaView>
    );
  }

  /*
   * ERROR
   */
  if (
    error ||
    !pedido ||
    !entrega
  ) {
    return (
      <SafeAreaView
        style={
          styles.safeArea
        }
        edges={[
          "top",
        ]}
      >
        <TrackingError
          message={
            error
          }
          onBack={
            handleGoBack
          }
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={
        styles.safeArea
      }
      edges={[
        "top",
      ]}
    >
      <View
        style={
          styles.screen
        }
      >
        {/*
         * HEADER
         */}
        <TrackingHeader
          pedidoId={
            pedido.id
          }
          onBack={
            handleGoBack
          }
        />

        {/*
         * MAPA + ELEMENTOS FLOTANTES
         */}
        <View
          style={
            styles.trackingArea
          }
        >
          {/*
           * MAPA
           */}
          <View
            style={
              styles.mapBackground
            }
          >
            <DeliveryMap
              stores={
                stores
              }
              destination={
                destinationPoint
              }
              courier={
                courierPoint
              }
              destinationLabel={
                direccionEntrega?.nombre
                  ? `${direccionEntrega.nombre} · ${pedido.direccion}`
                  : pedido.direccion
              }
              courierLabel={
                entrega.repartidor_nombre ||
                "Repartidor"
              }
              controlsTopInset={150}
              mapTopInset={155}
              mapBottomInset={310}
            />
          </View>

          {/*
           * ESTADO DEL PEDIDO
           */}
          <TrackingStatusCard
            estado={
              pedido.estado
            }
            tiempoEstimadoMin={
              entrega.tiempo_estimado_min
            }
          />

          {/*
           * PANEL INFERIOR
           */}
          <TrackingBottomSheet
            repartidorNombre={
              entrega.repartidor_nombre
            }
            repartidorTelefono={
              entrega.repartidor_telefono
            }
            direccion={
              pedido.direccion
            }
            referencia={
              pedido.referencia
            }
            productos={
              productos
            }
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles =
  StyleSheet.create({
    safeArea: {
      flex: 1,

      backgroundColor:
        Theme.colors.white,
    },

    screen: {
      flex: 1,

      backgroundColor:
        Theme.colors.white,
    },

    trackingArea: {
      flex: 1,

      position:
        "relative",

      overflow:
        "hidden",
    },

    mapBackground: {
      position:
        "absolute",

      top: 0,

      bottom: 0,

      left: 0,

      right: 0,

      backgroundColor:
        Theme.colors.catback,
    },
  });
