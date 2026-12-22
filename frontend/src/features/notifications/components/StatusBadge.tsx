import {
  StyleSheet,
  View,
} from "react-native";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

type Status =
  | "active"
  | "matched"
  | "expired";

interface StatusBadgeProps {
  status: Status;
}

const STATUS = {
  active: {
    label: "Activa",
    background: "#EEF7FF",
    color: Theme.colors.info,
    border: "#DCEEFF",
  },

  matched: {
    label: "Encontrada",
    background: "#ECFDF3",
    color: Theme.colors.success,
    border: "#D1FADF",
  },

  expired: {
    label: "Expirada",
    background: "#FEF2F2",
    color: Theme.colors.error,
    border: "#FEE2E2",
  },
} as const;

export function StatusBadge({
  status,
}: StatusBadgeProps) {
  const current = STATUS[status];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor:
            current.background,
          borderColor: current.border,
        },
      ]}
    >
      <View
        style={[
          styles.dot,
          {
            backgroundColor:
              current.color,
          },
        ]}
      />

      <AppText
        variant="small"
        weight="medium"
        style={{
          color: current.color,
        }}
      >
        {current.label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Theme.radius.pill,
    borderWidth: 1,
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },
});