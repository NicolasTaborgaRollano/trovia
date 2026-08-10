import { ActivityIndicator, Pressable, StyleSheet } from "react-native";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

type Variant = "primary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps {
  title: string;
  onPress?: () => void;

  variant?: Variant;
  size?: Size;

  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}

export function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  fullWidth = true,
}: ButtonProps) {
  const buttonStyle = [
    styles.base,
    styles[size],
    fullWidth && styles.fullWidth,
    styles[variant],
    disabled && styles.disabled,
  ];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        buttonStyle,
        pressed && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={
            variant === "primary"
              ? Theme.colors.white
              : Theme.colors.primary
          }
        />
      ) : (
        <AppText
          weight="bold"
          style={[
            styles.text,
            variant !== "primary" && {
              color: Theme.colors.primary,
            },
            variant === "danger" && {
              color: Theme.colors.white,
            },
          ]}
        >
          {title}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Theme.radius.lg,
    justifyContent: "center",
    alignItems: "center",
  },

  fullWidth: {
    width: "100%",
  },

  sm: {
    height: 40,
    paddingHorizontal: Theme.spacing.md,
  },

  md: {
    height: 52,
    paddingHorizontal: Theme.spacing.lg,
  },

  lg: {
    height: 60,
    paddingHorizontal: Theme.spacing.xl,
  },

  primary: {
    backgroundColor: Theme.colors.primary,
  },

  outline: {
    borderWidth: 1.5,
    borderColor: Theme.colors.primary,
    backgroundColor: "transparent",
  },

  ghost: {
    backgroundColor: "transparent",
  },

  danger: {
    backgroundColor: Theme.colors.error,
  },

  pressed: {
    transform: [
      {
        scale: 0.97,
      },
    ],
  },

  disabled: {
    opacity: 0.5,
  },

  text: {
    color: Theme.colors.white,
  },
});