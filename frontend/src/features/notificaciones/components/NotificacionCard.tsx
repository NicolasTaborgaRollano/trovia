import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  CheckCircle2,
  ChevronRight,
  Package,
  Tag,
} from "lucide-react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

export type NotificacionTipo =
  | "pedido"
  | "oferta"
  | "sistema";

export interface Notificacion {
  id: string;
  tipo: NotificacionTipo;
  titulo: string;
  descripcion: string;
  tiempo: string;
  leida: boolean;
}

interface NotificacionCardProps {
  notification: Notificacion;
  onPress?: (
    notification: Notificacion
  ) => void;
}

export function NotificacionCard({
  notification,
  onPress,
}: NotificacionCardProps) {
  const isPedido =
    notification.tipo === "pedido";

  const isOferta =
    notification.tipo === "oferta";

  const iconBackground = isPedido
    ? "#EEE9FF"
    : isOferta
      ? "#FFECEF"
      : "#E8F8F0";

  const iconColor = isPedido
    ? Theme.colors.primary
    : isOferta
      ? "#EC5C7A"
      : "#20B873";

  function renderIcon() {
    if (isPedido) {
      return (
        <Package
          size={24}
          color={iconColor}
          strokeWidth={2}
        />
      );
    }

    if (isOferta) {
      return (
        <Tag
          size={24}
          color={iconColor}
          strokeWidth={2}
        />
      );
    }

    return (
      <CheckCircle2
        size={24}
        color={iconColor}
        strokeWidth={2}
      />
    );
  }

  return (
    <Pressable
      onPress={() => onPress?.(notification)}
      accessibilityRole="button"
      accessibilityLabel={notification.titulo}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor:
              iconBackground,
          },
        ]}
      >
        {renderIcon()}
      </View>

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <AppText
            weight="bold"
            numberOfLines={1}
            style={styles.title}
          >
            {notification.titulo}
          </AppText>

          {!notification.leida ? (
            <View style={styles.unreadDot} />
          ) : null}
        </View>

        <AppText
          numberOfLines={2}
          style={styles.description}
        >
          {notification.descripcion}
        </AppText>
      </View>

      <View style={styles.right}>
        <AppText
          numberOfLines={1}
          style={styles.time}
        >
          {notification.tiempo}
        </AppText>

        <ChevronRight
          size={22}
          color="#A8ADBD"
          strokeWidth={1.8}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    minHeight: 80,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 20,

    // Mismo fondo que la pantalla
    backgroundColor: "#F8F7FF",

    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  content: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  title: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
    color: "#151A3D",
  },

  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Theme.colors.primary,
  },

  description: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 17,
    color: "#7A8299",
  },

  right: {
    alignSelf: "stretch",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingVertical: 1,
  },

  time: {
    maxWidth: 65,
    fontSize: 11,
    lineHeight: 15,
    color: "#8C93A5",
    textAlign: "right",
  },

  pressed: {
    opacity: 0.72,
  },
});