import { StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

import { StatusBadge } from "./StatusBadge";

interface AlertCardProps {
  title: string;
  description: string;
  category: string;
  createdAt: string;
  status: "active" | "matched" | "expired";
}

export function AlertCard({
  title,
  description,
  category,
  createdAt,
  status,
}: AlertCardProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.category}>
          <MaterialCommunityIcons
            name="hanger"
            size={16}
            color={Theme.colors.primary}
          />

          <AppText
            variant="small"
            weight="medium"
            style={styles.categoryText}
          >
            {category}
          </AppText>
        </View>

        <StatusBadge status={status} />
      </View>

      <AppText
        variant="title"
        weight="bold"
        style={styles.title}
      >
        {title}
      </AppText>

      <AppText
        variant="body"
        style={styles.description}
      >
        {description}
      </AppText>

      <View style={styles.footer}>
        <View style={styles.date}>
          <MaterialCommunityIcons
            name="clock-outline"
            size={16}
            color={Theme.colors.textMuted}
          />

          <AppText
            variant="small"
            style={styles.dateText}
          >
            {createdAt}
          </AppText>
        </View>

        <MaterialCommunityIcons
          name="chevron-right"
          size={22}
          color={Theme.colors.textMuted}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
    padding: Theme.spacing.md,
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Theme.spacing.sm,
  },

  category: {
    flexDirection: "row",
    alignItems: "center",
  },

  categoryText: {
    color: Theme.colors.primary,
    marginLeft: Theme.spacing.xs,
  },

  title: {
    marginBottom: Theme.spacing.sm,
  },

  description: {
    color: Theme.colors.textSecondary,
    marginBottom: Theme.spacing.md,
  },

  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  date: {
    flexDirection: "row",
    alignItems: "center",
  },

  dateText: {
    color: Theme.colors.textMuted,
    marginLeft: Theme.spacing.xs,
  },
});