import { StyleSheet, TouchableOpacity, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

interface NewAlertButtonProps {
  onPress?: () => void;
}

export function NewAlertButton({ onPress }: NewAlertButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={styles.container}
      onPress={onPress}
    >
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons
          name="plus"
          size={24}
          color={Theme.colors.white}
        />
      </View>

      <View style={styles.content}>
        <AppText variant="caption" weight="bold">
          Crear nueva alerta
        </AppText>

        <AppText variant="small" style={styles.subtitle}>
          Solicita una prenda y deja que las tiendas la encuentren por ti.
        </AppText>
      </View>

      <MaterialCommunityIcons
        name="chevron-right"
        size={15}
        color={Theme.colors.textSecondary}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.xs,
    padding: Theme.spacing.md,
    borderRadius: Theme.radius.lg,
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    flexDirection: "row",
    alignItems: "center",
  },

  iconContainer: {
    width: 22,
    height: 22,
    borderRadius: Theme.radius.pill,
    backgroundColor: Theme.colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Theme.spacing.md,
  },

  content: {
    flex: 1,
  },

  subtitle: {
    color: Theme.colors.textSecondary,
    marginTop: Theme.spacing.xs,
  },
});