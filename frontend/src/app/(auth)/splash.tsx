import { View, StyleSheet } from "react-native";
import { AppText } from "@/components/Text";

export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <AppText variant="h1" weight="bold">
        Bienvenido a Trovia
      </AppText>

      <AppText variant="body" style={{ marginTop: 12 }}>
        Busca, pide y encuentra lo que quieras
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
});