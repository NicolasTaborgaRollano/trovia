import { StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { AppText } from "@/components/Text";
import { Theme } from "@/theme";

export function HeroBanner() {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons
          name="bell-ring-outline"
          size={24}
          color={Theme.colors.white}
        />
      </View>

      <View style={styles.content}>
        <AppText
          variant="body"
          weight="bold"
          style={styles.title}
        >
          Encuentra lo que buscas
        </AppText>

        <AppText
          variant="caption"
          style={styles.description}
        >
          Recibe avisos cuando aparezcan productos,
          prendas u ofertas que coincidan con tus alertas.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.md,
    backgroundColor: Theme.colors.primary,
    borderRadius: Theme.radius.xl,
    flexDirection: "row",
    alignItems: "center",
  },

  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(255,255,255,0.16)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: Theme.spacing.md,
  },

  content: {
    flex: 1,
  },

  title: {
    color: Theme.colors.white,
    marginBottom: 4,
  },

  description: {
    color: "rgba(255,255,255,0.88)",
    lineHeight: 19,
  },
});