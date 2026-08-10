import { StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

export function HeroBanner() {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons
          name="bell-ring-outline"
          size={36}
          color={Theme.colors.primary}
        />
      </View>

      <View style={styles.content}>
        <AppText
          variant="caption"
          weight="bold"
          style={styles.title}
        >
          Nunca pierdas una oportunidad
        </AppText>

        <AppText
          variant="caption"
          style={styles.description}
        >
          Cuando una tienda publique una prenda similar a tu búsqueda,
          recibirás una notificación al instante.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
    padding: Theme.spacing.lg,
    backgroundColor: Theme.colors.primary,
    borderRadius: Theme.radius.xl,
    flexDirection: "row",
    alignItems: "center",
  },

  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: Theme.radius.pill,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: Theme.spacing.md,
  },

  content: {
    flex: 1,
  },

  title: {
    color: Theme.colors.white,
    marginBottom: Theme.spacing.xs,
  },

  description: {
    color: "rgba(255,255,255,0.9)",
  },
});