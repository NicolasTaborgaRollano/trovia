import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Package,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import type {
  Pedido,
  PedidoEstado,
} from "@/features/home/services/pedido.services";

interface PedidoCardProps {
  pedido: Pedido;

  cantidadProductos?: number;

  onPress: () => void;
}

function formatFecha(
  fecha: string
) {
  const date = new Date(fecha);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return fecha;
  }

  return date.toLocaleDateString(
    "es-BO",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
}

function getEstadoConfig(
  estado: PedidoEstado
) {
  switch (estado) {
    case "PENDIENTE":
      return {
        label: "Pendiente",
        color: "#5130CF",
        background: "#F0ECFF",
        icon: Clock3,
      };

    case "CONFIRMADO":
      return {
        label: "Confirmado",
        color: "#008C54",
        background: "#E8FAF0",
        icon: CheckCircle2,
      };

    case "EN_PREPARACION":
      return {
        label: "En preparación",
        color: "#008C54",
        background: "#E8FAF0",
        icon: Package,
      };

    case "EN_CAMINO":
      return {
        label: "En camino",
        color: "#008C54",
        background: "#E8FAF0",
        icon: Truck,
      };

    case "ENTREGADO":
      return {
        label: "Entregado",
        color: "#2478D4",
        background: "#EAF3FF",
        icon: CheckCircle2,
      };

    case "CANCELADO":
      return {
        label: "Cancelado",
        color: "#D72D49",
        background: "#FFEAF0",
        icon: XCircle,
      };
  }
}

export function PedidoCard({
  pedido,
  cantidadProductos,
  onPress,
}: PedidoCardProps) {
  const estado =
    getEstadoConfig(
      pedido.estado
    );

  const EstadoIcon =
    estado.icon;

  const total =
    Number(
      pedido.total
    );

  const totalFormatted =
    Number.isFinite(total)
      ? total.toFixed(2)
      : "—";

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver pedido ${pedido.id.slice(0, 8)}`}
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
      ]}
    >
      {/* ICONO DEL PEDIDO */}

      <View style={styles.orderIcon}>
        <Package
          size={27}
          color="#4D2BCE"
          strokeWidth={2}
        />
      </View>

      {/* INFORMACIÓN */}

      <View style={styles.information}>
        <AppText
          weight="bold"
          numberOfLines={1}
          style={styles.orderTitle}
        >
          Pedido #{pedido.id.slice(0, 8)}
        </AppText>

        <View style={styles.details}>
          <View style={styles.detail}>
            <CalendarDays
              size={14}
              color="#8290AB"
              strokeWidth={2}
            />

            <AppText
              numberOfLines={1}
              style={styles.detailText}
            >
              {formatFecha(
                pedido.created_at
              )}
            </AppText>
          </View>

          {cantidadProductos !== undefined && (
            <View style={styles.detail}>
              <ShoppingBag
                size={14}
                color="#8290AB"
                strokeWidth={2}
              />

              <AppText
                numberOfLines={1}
                style={styles.detailText}
              >
                {cantidadProductos}{" "}
                {cantidadProductos === 1
                  ? "producto"
                  : "productos"}
              </AppText>
            </View>
          )}
        </View>
      </View>

      {/* ESTADO Y TOTAL */}

      <View style={styles.rightContent}>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor:
                estado.background,
            },
          ]}
        >
          <EstadoIcon
            size={14}
            color={estado.color}
            strokeWidth={2}
          />

          <AppText
            weight="medium"
            numberOfLines={1}
            style={[
              styles.statusText,
              {
                color:
                  estado.color,
              },
            ]}
          >
            {estado.label}
          </AppText>
        </View>

        <AppText
          weight="bold"
          numberOfLines={1}
          style={styles.total}
        >
          Bs {totalFormatted}
        </AppText>
      </View>

      {/* FLECHA */}

      <ChevronRight
        size={19}
        color="#8390AC"
        strokeWidth={2}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    minHeight: 100,

    paddingHorizontal: 12,
    paddingVertical: 14,

    borderRadius: 19,

    borderWidth: 1,
    borderColor: "#E9E7F1",

    backgroundColor:
      Theme.colors.white,

    flexDirection: "row",
    alignItems: "center",

    gap: 10,

    shadowColor: "#8A82AC",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.07,
    shadowRadius: 9,

    elevation: 2,
  },

  orderIcon: {
    width: 49,
    height: 49,

    borderRadius: 25,

    backgroundColor: "#F0EDFF",

    alignItems: "center",
    justifyContent: "center",
  },

  information: {
    flex: 1,
    minWidth: 0,

    justifyContent: "center",
  },

  orderTitle: {
    fontSize: 14,
    lineHeight: 20,

    color: Theme.colors.text,
  },

  details: {
    marginTop: 7,

    flexDirection: "row",
    flexWrap: "wrap",

    alignItems: "center",

    columnGap: 10,
    rowGap: 4,
  },

  detail: {
    flexDirection: "row",
    alignItems: "center",

    gap: 4,
  },

  detailText: {
    fontSize: 10,
    lineHeight: 15,

    color: "#8290AB",
  },

  rightContent: {
    maxWidth: 110,

    alignItems: "flex-end",
    justifyContent: "center",

    gap: 10,
  },

  statusBadge: {
    maxWidth: 110,
    minHeight: 27,

    paddingHorizontal: 7,

    borderRadius: 15,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    gap: 4,
  },

  statusText: {
    flexShrink: 1,

    fontSize: 10,
    lineHeight: 14,
  },

  total: {
    fontSize: 14,
    lineHeight: 20,

    color: Theme.colors.text,

    textAlign: "right",
  },

  pressed: {
    opacity: 0.7,
  },
});