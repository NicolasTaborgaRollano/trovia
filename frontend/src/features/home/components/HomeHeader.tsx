import { Image, Pressable, StyleSheet, View } from "react-native";
import { Heart, ShoppingCart } from "lucide-react-native";

import { Theme } from "@/theme";

export function HomeHeader() {
  return (
    <View style={styles.container}>
      <Image
        source={require("../../../../assets/images/trovia.png")}
        resizeMode="contain"
        style={styles.logo}
      />

      <View style={styles.actions}>
        <Pressable style={styles.iconButton}>
          <Heart
            size={20}
            color={Theme.colors.text}
            strokeWidth={2}
          />
        </Pressable>

        <Pressable style={styles.iconButton}>
          <ShoppingCart
            size={20}
            color={Theme.colors.text}
            strokeWidth={2}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 70,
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
});