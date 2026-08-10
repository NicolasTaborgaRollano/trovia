import { Image, Pressable, StyleSheet, View } from "react-native";
import { Heart, ShoppingCart } from "lucide-react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

export function ExploreHeader() {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Image
          source={require("../../../../assets/images/trovia.png")}
          resizeMode="contain"
          style={styles.logo}
        />

        <View style={styles.actions}>
          <Pressable style={styles.iconButton}>
            <Heart
              size={24}
              color={Theme.colors.text}
              strokeWidth={2}
            />
          </Pressable>

          <Pressable style={styles.iconButton}>
            <ShoppingCart
              size={24}
              color={Theme.colors.text}
              strokeWidth={2}
            />
          </Pressable>
        </View>
      </View>

      <View style={styles.textContainer}>
        <AppText
          variant="h1"
          weight="bold"
          style={styles.title}
        >
          Explorar tiendas
        </AppText>

        <AppText
          variant="small"
          style={styles.subtitle}
        >
          Descubre tiendas locales y apoya lo nuestro.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,
  },

  topRow: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 1,
  },

  logo: {
    width: 130,
    height: 80,
  },

  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },

  iconButton: {
    padding: 4,
  },

  textContainer: {
    gap: 4,
  },

  title: {
    color: Theme.colors.text,
  },

  subtitle: {
    color: Theme.colors.textSecondary,
  },
});