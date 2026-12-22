import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

export type NotificationCategory =
  | "todos"
  | "pedidos"
  | "ofertas"
  | "sistema";

interface NotificacionesTabsProps {
  activeCategory: NotificationCategory;
  onChange: (
    category: NotificationCategory
  ) => void;
}

const tabs: {
  id: NotificationCategory;
  label: string;
  count: number;
}[] = [
  {
    id: "todos",
    label: "Todos",
    count: 12,
  },
  {
    id: "pedidos",
    label: "Pedidos",
    count: 4,
  },
  {
    id: "ofertas",
    label: "Ofertas",
    count: 5,
  },
  {
    id: "sistema",
    label: "Sistema",
    count: 3,
  },
];

export function NotificacionesTabs({
  activeCategory,
  onChange,
}: NotificacionesTabsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {tabs.map((tab) => {
        const active =
          activeCategory === tab.id;

        return (
          <Pressable
            key={tab.id}
            onPress={() => onChange(tab.id)}
            accessibilityRole="button"
            accessibilityLabel={`Filtrar ${tab.label}`}
            style={({ pressed }) => [
              styles.tab,
              active && styles.activeTab,
              pressed && styles.pressed,
            ]}
          >
            <AppText
              weight={active ? "bold" : "regular"}
              style={[
                styles.label,
                active && styles.activeLabel,
              ]}
            >
              {tab.label}
            </AppText>

            <View
              style={[
                styles.count,
                active && styles.activeCount,
              ]}
            >
              <AppText
                weight="bold"
                style={[
                  styles.countText,
                  active && styles.activeCountText,
                ]}
              >
                {tab.count}
              </AppText>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
    paddingVertical: -10,
  },

  tab: {
    height: 35,
    paddingHorizontal: 15,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#E1E2EB",
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  activeTab: {
    borderColor: Theme.colors.primary,
    backgroundColor: Theme.colors.primary,
  },

  label: {
    fontSize: 12,
    lineHeight: 20,
    color: "#70788F",
  },

  activeLabel: {
    color: Theme.colors.white,
  },

  count: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 0,
    borderRadius: 14,
    backgroundColor: "#F0F1F6",
    alignItems: "center",
    justifyContent: "center",
  },

  activeCount: {
    backgroundColor: "rgba(255,255,255,0.18)",
  },

  countText: {
    fontSize: 12,
    lineHeight: 16,
    color: "#777E92",
  },

  activeCountText: {
    color: Theme.colors.white,
  },

  pressed: {
    opacity: 0.75,
  },
});