import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

interface NewAlertButtonProps {
  onPress?: () => void;
}

export function NewAlertButton({
  onPress,
}: NewAlertButtonProps) {
  function handlePress() {
    if (onPress) {
      onPress();
      return;
    }

    router.push("/crear-alerta");
  }

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel="Crear nueva alerta"
    >
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons
          name="plus"
          size={20}
          color={Theme.colors.white}
        />
      </View>

      <View style={styles.content}>
        <AppText
          variant="body"
          weight="bold"
          style={styles.title}
        >
          Crear nueva alerta
        </AppText>

        <AppText
          variant="small"
          style={styles.subtitle}
          numberOfLines={2}
        >
          Avísame cuando aparezca algo que estoy buscando.
        </AppText>
      </View>

      <View style={styles.chevronContainer}>
        <MaterialCommunityIcons
          name="chevron-right"
          size={21}
          color={Theme.colors.textMuted}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
    minHeight: 72,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: 12,
    borderRadius: Theme.radius.lg,
    backgroundColor: Theme.colors.white,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    flexDirection: "row",
    alignItems: "center",
  },

  pressed: {
    opacity: 0.7,
  },

  iconContainer: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Theme.colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Theme.spacing.md,
  },

  content: {
    flex: 1,
    paddingRight: 8,
  },

  title: {
    color: Theme.colors.text,
  },

  subtitle: {
    color: Theme.colors.textSecondary,
    marginTop: 3,
    lineHeight: 18,
  },

  chevronContainer: {
    width: 28,
    height: 28,
    justifyContent: "center",
    alignItems: "center",
  },
});