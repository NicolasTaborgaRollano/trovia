import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

type Status = "active" | "matched" | "expired";

interface StatusBadgeProps {
  status: Status;
}

const STATUS = {
  active: {
    label: "Activa",
    background: "#EEF7FF",
    color: Theme.colors.info,
  },
  matched: {
    label: "Encontrada",
    background: "#ECFDF3",
    color: Theme.colors.success,
  },
  expired: {
    label: "Expirada",
    background: "#FEF2F2",
    color: Theme.colors.error,
  },
} as const;

export function StatusBadge({ status }: StatusBadgeProps) {
  const current = STATUS[status];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: current.background },
      ]}
    >
      <AppText
        variant="small"
        weight="medium"
        style={{ color: current.color }}
      >
        {current.label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "flex-start",
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: Theme.spacing.xs,
    borderRadius: Theme.radius.pill,
  },
});