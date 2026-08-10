import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/Text/AppText";

export function CameraHint() {
  return (
    <View style={styles.container}>
      <AppText
        variant="body"
        weight="medium"
        style={styles.text}
      >
        Centra la prenda dentro del marco
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 140,
    left: 24,
    right: 24,
    alignItems: "center",
  },

  text: {
    color: "#FFFFFF",
    textAlign: "center",
    opacity: 0.9,
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: {
      width: 0,
      height: 1,
    },
    textShadowRadius: 4,
  },
});