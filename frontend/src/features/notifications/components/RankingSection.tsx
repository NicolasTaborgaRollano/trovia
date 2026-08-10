import { StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

const ranking = [
  {
    id: "1",
    name: "Nike Air Force 1",
    requests: 248,
  },
  {
    id: "2",
    name: "Chaqueta Oversize Negra",
    requests: 197,
  },
  {
    id: "3",
    name: "Cargo Beige",
    requests: 156,
  },
];

export function RankingSection() {
  return (
    <View style={styles.container}>
      <AppText
        variant="caption"
        weight="bold"
        style={styles.title}
      >
        Tendencias 🔥
      </AppText>

      {ranking.map((item, index) => (
        <View key={item.id} style={styles.card}>
          <View style={styles.left}>
            <View style={styles.position}>
              <AppText variant="caption" weight="bold">
                #{index + 1}
              </AppText>
            </View>

            <View style={styles.info}>
              <AppText variant="caption" weight="bold">
                {item.name}
              </AppText>

              <AppText variant="small" style={styles.requests}>
                {item.requests} solicitudes
              </AppText>
            </View>
          </View>

          <MaterialCommunityIcons
            name="trending-up"
            size={22}
            color={Theme.colors.primary}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Theme.spacing.md,
    marginBottom: Theme.spacing.xxxl,
  },

  title: {
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
  },

  card: {
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
    padding: Theme.spacing.md,
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  left: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  position: {
    width: 35,
    height: 35,
    borderRadius: Theme.radius.pill,
    backgroundColor: Theme.colors.surface,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Theme.spacing.md,
  },

  info: {
    flex: 1,
  },

  requests: {
    color: Theme.colors.textSecondary,
    marginTop: Theme.spacing.xs,
  },
});