import { StyleSheet, TouchableOpacity, View } from "react-native";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

interface NotificationsTabsProps {
  activeTab?: "active" | "history";
  onChange?: (tab: "active" | "history") => void;
}

export function NotificationsTabs({
  activeTab = "active",
  onChange,
}: NotificationsTabsProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.tab,
          activeTab === "active" && styles.activeTab,
        ]}
        onPress={() => onChange?.("active")}
      >
        <AppText
          variant="body"
          weight={activeTab === "active" ? "bold" : "regular"}
          style={[
            styles.text,
            activeTab === "active" && styles.activeText,
          ]}
        >
          Activas
        </AppText>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.tab,
          activeTab === "history" && styles.activeTab,
        ]}
        onPress={() => onChange?.("history")}
      >
        <AppText
          variant="body"
          weight={activeTab === "history" ? "bold" : "regular"}
          style={[
            styles.text,
            activeTab === "history" && styles.activeText,
          ]}
        >
          Historial
        </AppText>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.sm,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.pill,
    padding: Theme.spacing.xs,
  },

  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.radius.pill,
  },

  activeTab: {
    backgroundColor: Theme.colors.white,
  },

  text: {
    color: Theme.colors.textSecondary,
  },

  activeText: {
    color: Theme.colors.primary,
  },
});