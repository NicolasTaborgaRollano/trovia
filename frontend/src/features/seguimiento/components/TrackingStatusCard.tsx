import {
  StyleSheet,
  View,
} from "react-native";

import {
  Bike,
  Clock3,
  Package,
} from "lucide-react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

import {
  PedidoEstado,
} from "@/features/home/services/pedido.services";

interface TrackingStatusCardProps {
  estado: PedidoEstado;

  tiempoEstimadoMin?:
    | number
    | null;
}

export function TrackingStatusCard({
  estado,
  tiempoEstimadoMin,
}: TrackingStatusCardProps) {
  const progress =
    getEstadoProgress(
      estado
    );

  return (
    <View
      style={
        styles.trackingCard
      }
    >
      {/* PARTE SUPERIOR */}
      <View
        style={
          styles.trackingTopRow
        }
      >
        <View>
          <AppText
            style={
              styles.etaLabel
            }
          >
            {tiempoEstimadoMin !==
            null &&
            tiempoEstimadoMin !==
              undefined
              ? "Tiempo estimado"
              : "Estado del pedido"}
          </AppText>

          <AppText
            style={
              styles.etaBig
            }
          >
            {tiempoEstimadoMin !==
            null &&
            tiempoEstimadoMin !==
              undefined
              ? `${tiempoEstimadoMin} min`
              : getEstadoTitulo(
                  estado
                )}
          </AppText>
        </View>

        <View
          style={
            styles.statusMiniIcon
          }
        >
          {estado ===
          "ENTREGADO" ? (
            <Package
              size={24}
              color={
                Theme.colors.primary
              }
            />
          ) : (
            <Bike
              size={24}
              color={
                Theme.colors.primary
              }
            />
          )}
        </View>
      </View>

      {/* PROGRESO */}
      <View
        style={
          styles.progressBar
        }
      >
        {[1, 2, 3, 4].map(
          (step) => (
            <View
              key={step}
              style={[
                styles.progressSegment,

                progress >=
                  step &&
                  styles.progressSegmentActive,
              ]}
            />
          )
        )}
      </View>

      {/* ESTADO ACTUAL */}
      <View
        style={
          styles.currentStatusRow
        }
      >
        <View
          style={
            styles.currentStatusText
          }
        >
          <AppText
            numberOfLines={1}
            style={
              styles.currentStatusTitle
            }
          >
            {getEstadoTitulo(
              estado
            )}
          </AppText>

          <AppText
            numberOfLines={2}
            style={
              styles.currentStatusDescription
            }
          >
            {getEstadoDescripcion(
              estado
            )}
          </AppText>
        </View>

        <Clock3
          size={18}
          color={
            Theme.colors
              .textSecondary
          }
        />
      </View>
    </View>
  );
}

function getEstadoProgress(
  estado: PedidoEstado
) {
  switch (estado) {
    case "PENDIENTE":
      return 0;

    case "CONFIRMADO":
      return 1;

    case "EN_PREPARACION":
      return 2;

    case "EN_CAMINO":
      return 3;

    case "ENTREGADO":
      return 4;

    case "CANCELADO":
      return 0;

    default:
      return 0;
  }
}

function getEstadoTitulo(
  estado: PedidoEstado
) {
  switch (estado) {
    case "PENDIENTE":
      return "Pedido recibido";

    case "CONFIRMADO":
      return "Pedido confirmado";

    case "EN_PREPARACION":
      return "Preparando tu pedido";

    case "EN_CAMINO":
      return "Tu pedido está en camino";

    case "ENTREGADO":
      return "Pedido entregado";

    case "CANCELADO":
      return "Pedido cancelado";

    default:
      return "Tu pedido";
  }
}

function getEstadoDescripcion(
  estado: PedidoEstado
) {
  switch (estado) {
    case "PENDIENTE":
      return "Estamos esperando la confirmación del pedido.";

    case "CONFIRMADO":
      return "El pedido fue confirmado correctamente.";

    case "EN_PREPARACION":
      return "Tu pedido se está preparando para salir.";

    case "EN_CAMINO":
      return "El repartidor está llevando tu pedido.";

    case "ENTREGADO":
      return "Tu pedido llegó a destino.";

    case "CANCELADO":
      return "Este pedido fue cancelado.";

    default:
      return "";
  }
}

const styles =
  StyleSheet.create({
    trackingCard: {
      position:
        "absolute",

      top: 14,

      left: 16,
      right: 16,

      zIndex: 30,

      paddingHorizontal:
        15,

      paddingTop:
        14,

      paddingBottom:
        13,

      borderRadius:
        18,

      backgroundColor:
        "rgba(255,255,255,0.97)",

      elevation: 10,

      shadowColor:
        "#000000",

      shadowOffset: {
        width: 0,
        height: 4,
      },

      shadowOpacity:
        0.18,

      shadowRadius:
        10,
    },

    trackingTopRow: {
      flexDirection:
        "row",

      justifyContent:
        "space-between",

      alignItems:
        "center",
    },

    etaLabel: {
      fontSize: 10,

      lineHeight: 14,

      fontWeight:
        "600",

      color:
        Theme.colors
          .textSecondary,
    },

    etaBig: {
      marginTop: 1,

      fontSize: 23,

      lineHeight: 27,

      fontWeight:
        "700",

      color:
        Theme.colors.text,
    },

    statusMiniIcon: {
      width: 42,

      height: 42,

      borderRadius:
        12,

      backgroundColor:
        Theme.colors.catback,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    /*
     * LÍNEAS DE PROGRESO
     */
    progressBar: {
      width: "100%",

      flexDirection:
        "row",

      alignItems:
        "center",

      gap: 7,

      marginTop: 12,

      marginBottom:
        11,
    },

    progressSegment: {
      flex: 1,

      height: 7,

      borderRadius:
        999,

      backgroundColor:
        "#E2DDF4",
    },

    progressSegmentActive: {
      backgroundColor:
        Theme.colors.primary,

      borderColor:
        Theme.colors.primary,

      shadowColor:
        Theme.colors.primary,

      shadowOffset: {
        width: 0,
        height: 2,
      },

      shadowOpacity:
        0.18,

      shadowRadius:
        4,

      elevation: 4,
    },

    currentStatusRow: {
      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",
    },

    currentStatusText: {
      flex: 1,

      paddingRight:
        10,
    },

    currentStatusTitle: {
      fontSize: 13,

      lineHeight: 17,

      fontWeight:
        "700",

      color:
        Theme.colors.text,
    },

    currentStatusDescription: {
      marginTop: 2,

      fontSize: 10,

      lineHeight: 14,

      color:
        Theme.colors
          .textSecondary,
    },
  });