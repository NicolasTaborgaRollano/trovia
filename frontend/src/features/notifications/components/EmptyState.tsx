import { StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

export function EmptyState() {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons
          name="bell-off-outline"
          size={56}
          color={Theme.colors.primary}
        />
      </View>

      <AppText
        variant="h2"
        weight="bold"
        style={styles.title}
      >
        No tienes alertas
      </AppText>

      <AppText
        variant="body"
        style={styles.description}
      >
        Cuando crees una alerta para buscar una prenda, aparecerá aquí. Trovia
        te notificará cuando alguna tienda publique un producto que coincida con
        tu búsqueda.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Theme.spacing.xl,
    paddingVertical: Theme.spacing.xxxl,
  },

  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: Theme.radius.pill,
    backgroundColor: Theme.colors.surface,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Theme.spacing.lg,
  },

  title: {
    textAlign: "center",
    marginBottom: Theme.spacing.sm,
  },

  description: {
    textAlign: "center",
    color: Theme.colors.textSecondary,
    lineHeight: 24,
    maxWidth: 300,
  },
});