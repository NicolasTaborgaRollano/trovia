import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { router } from "expo-router";
import {
  BellPlus,
  Search,
} from "lucide-react-native";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

export function StatsSection() {
  function handleCreateAlertPress() {
    router.push("/crear-alerta");
  }

  function handleExplorePress() {
    router.push("/(tabs)/explore");
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppText
          variant="title"
          weight="bold"
          style={styles.title}
        >
          Encuentra lo que buscas
        </AppText>

        <AppText
          variant="small"
          style={styles.description}
        >
          Crea una alerta para algo específico
          o descubre nuevos productos.
        </AppText>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={handleCreateAlertPress}
          style={({ pressed }) => [
            styles.primaryAction,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Crear alerta"
        >
          <BellPlus
            size={18}
            color={Theme.colors.white}
            strokeWidth={2}
          />

          <AppText
            variant="small"
            weight="medium"
            style={styles.primaryActionText}
          >
            Crear alerta
          </AppText>
        </Pressable>

        <Pressable
          onPress={handleExplorePress}
          style={({ pressed }) => [
            styles.secondaryAction,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Explorar productos"
        >
          <Search
            size={18}
            color={Theme.colors.primary}
            strokeWidth={2}
          />

          <AppText
            variant="small"
            weight="medium"
            style={styles.secondaryActionText}
          >
            Explorar
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Theme.colors.catback,

    borderRadius: 22,

    padding: 20,

    marginBottom: Theme.spacing.lg,
  },

  header: {
    marginBottom: 18,
  },

  title: {
    color: Theme.colors.text,
    fontSize: 18,
    marginBottom: 6,
  },

  description: {
    color: Theme.colors.textSecondary,
    lineHeight: 20,
  },

  actions: {
    flexDirection: "row",
    gap: 10,
  },

  primaryAction: {
    flex: 1,

    minHeight: 44,

    borderRadius: 14,

    backgroundColor: Theme.colors.primary,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    gap: 7,

    paddingHorizontal: 12,
  },

  primaryActionText: {
    color: Theme.colors.white,
  },

  secondaryAction: {
    flex: 1,

    minHeight: 44,

    borderRadius: 14,

    backgroundColor: Theme.colors.white,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    gap: 7,

    paddingHorizontal: 12,
  },

  secondaryActionText: {
    color: Theme.colors.primary,
  },

  pressed: {
    opacity: 0.75,
  },
});