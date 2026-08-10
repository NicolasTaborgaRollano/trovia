import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

export function AlertHeader() {
  return (
    <View style={styles.container}>
      <AppText
        variant="caption"
        style={styles.greeting}
      >

      </AppText>

      <AppText
        variant="display"
        weight="bold"
        style={styles.title}
      >
        Notificaciones
      </AppText>

      <AppText
        variant="caption"
        style={styles.subtitle}
      >
        
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.md,
    marginBottom: Theme.spacing.lg,
  },

  greeting: {
    color: Theme.colors.textSecondary,
    marginBottom: Theme.spacing.xs,
  },

  title: {
    marginBottom: Theme.spacing.sm,
  },

  subtitle: {
    color: Theme.colors.textSecondary,
  },
}); 