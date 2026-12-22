import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  Package,
  RefreshCw,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface PedidosStatusStateProps {
  loading?: boolean;

  error?: string | null;

  empty?: boolean;

  filteredEmpty?: boolean;

  onRetry?: () => void;
}

export function PedidosStatusState({
  loading = false,
  error = null,
  empty = false,
  filteredEmpty = false,
  onRetry,
}: PedidosStatusStateProps) {
  if (
    !loading &&
    !error &&
    !empty &&
    !filteredEmpty
  ) {
    return null;
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator
          size="large"
          color={Theme.colors.primary}
        />

        <AppText style={styles.description}>
          Cargando pedidos...
        </AppText>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <RefreshCw
            size={30}
            color={Theme.colors.primary}
          />
        </View>

        <AppText
          weight="bold"
          style={styles.title}
        >
          No pudimos cargar tus pedidos
        </AppText>

        <AppText style={styles.description}>
          {error}
        </AppText>

        {!!onRetry && (
          <Pressable
            onPress={onRetry}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.retryButton,
              pressed && styles.pressed,
            ]}
          >
            <RefreshCw
              size={17}
              color={Theme.colors.white}
            />

            <AppText
              weight="medium"
              style={styles.retryText}
            >
              Reintentar
            </AppText>
          </Pressable>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Package
          size={34}
          color={Theme.colors.primary}
          strokeWidth={1.8}
        />
      </View>

      <AppText
        weight="bold"
        style={styles.title}
      >
        {filteredEmpty
          ? "No hay pedidos en esta categoría"
          : "Todavía no tienes pedidos"}
      </AppText>

      <AppText style={styles.description}>
        {filteredEmpty
          ? "Prueba seleccionando otro filtro."
          : "Tus compras aparecerán aquí."}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 270,

    paddingHorizontal: 18,
    paddingVertical: 45,

    alignItems: "center",
    justifyContent: "center",
  },

  iconContainer: {
    width: 74,
    height: 74,

    marginBottom: 18,

    borderRadius: 37,

    backgroundColor: "#F0EDFF",

    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    fontSize: 18,
    lineHeight: 25,

    textAlign: "center",

    color: Theme.colors.text,
  },

  description: {
    marginTop: 8,

    fontSize: 13,
    lineHeight: 20,

    textAlign: "center",

    color: Theme.colors.textSecondary,
  },

  retryButton: {
    minHeight: 44,

    marginTop: 22,

    paddingHorizontal: 20,

    borderRadius: 14,

    backgroundColor:
      Theme.colors.primary,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    gap: 9,
  },

  retryText: {
    fontSize: 13,
    color: Theme.colors.white,
  },

  pressed: {
    opacity: 0.7,
  },
});