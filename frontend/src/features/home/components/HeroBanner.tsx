import { ImageBackground, Pressable, StyleSheet, View } from "react-native";
import { ChevronRight } from "lucide-react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

export function HeroBanner() {
  return (
    <ImageBackground
      source={require("../../../../assets/images/hero-banner.png")}
      imageStyle={styles.image}
      style={styles.container}
    >
      <View style={styles.overlay} />

      <View style={styles.content}>
        <AppText
            variant="small"
            weight="light"
            style={styles.title}
            >
            Inspirate{"\n"}Descubre{"\n"}Compra Local
        </AppText>

        <AppText style={styles.subtitle}>
         Todo en un solo lugar
        </AppText>

        <Pressable style={styles.button}>
          <AppText style={styles.buttonText}>Explorar</AppText>

          <ChevronRight
            size={18}
            color={Theme.colors.white}
          />
        </Pressable>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 190,
    borderRadius: 24,
    overflow: "hidden",
    marginBottom: 20,
    justifyContent: "flex-end",
  },

  image: {
    borderRadius: 24,
  },

  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.35)",
  },

  content: {
    padding: 22,
  },

  title: {
    color: Theme.colors.white,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
  },

  subtitle: {
    color: Theme.colors.white,
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.9,
    marginBottom: 18,
  },

  button: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Theme.colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
  },

  buttonText: {
    color: Theme.colors.white,
    fontWeight: "600",
  },
});