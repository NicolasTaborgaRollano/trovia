import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";
import {
  PasswordStrength,
  getPasswordStrengthColor,
  getPasswordStrengthLabel,
} from "@/auth/validation";

interface PasswordStrengthProps {
  strength: PasswordStrength;
}

export function PasswordStrengthIndicator({
  strength,
}: PasswordStrengthProps) {
  const color = getPasswordStrengthColor(strength);

  const width =
    strength === "weak"
      ? "33%"
      : strength === "medium"
      ? "66%"
      : "100%";

  return (
    <View style={styles.container}>
      <View style={styles.track}>
        <View
          style={[
            styles.progress,
            {
              width,
              backgroundColor: color,
            },
          ]}
        />
      </View>

      <AppText
        variant="small"
        style={[
          styles.label,
          {
            color,
          },
        ]}
      >
        Seguridad: {getPasswordStrengthLabel(strength)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: -Theme.spacing.md,
    marginBottom: Theme.spacing.lg,
  },

  track: {
    height: 6,
    backgroundColor: Theme.colors.border,
    borderRadius: Theme.radius.pill,
    overflow: "hidden",
  },

  progress: {
    height: "100%",
    borderRadius: Theme.radius.pill,
  },

  label: {
    marginTop: Theme.spacing.xs,
  },
});